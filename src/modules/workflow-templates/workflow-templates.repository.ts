import { Prisma, WorkflowTemplate, WorkflowTemplateVersion } from '@prisma/client';
import { prisma } from '../../config/database';
import {
  CreateWorkflowStepInput,
  CreateWorkflowTemplateDto,
  UpdateWorkflowTemplateDto,
  WorkflowTemplateFilterQuery,
} from './workflow-templates.types';

export class WorkflowTemplatesRepository {
  public async findById(
    organizationId: string,
    id: string
  ): Promise<WorkflowTemplate | null> {
    return prisma.workflowTemplate.findFirst({
      where: { id, organizationId },
      include: {
        versions: {
          orderBy: { versionNumber: 'desc' },
          include: {
            steps: {
              orderBy: { stepOrder: 'asc' },
              include: { conditions: true, slaRules: true },
            },
          },
        },
      },
    });
  }

  public async findByCode(
    organizationId: string,
    code: string
  ): Promise<WorkflowTemplate | null> {
    return prisma.workflowTemplate.findUnique({
      where: {
        organizationId_code: {
          organizationId,
          code,
        },
      },
      include: {
        versions: {
          orderBy: { versionNumber: 'desc' },
          include: {
            steps: {
              orderBy: { stepOrder: 'asc' },
              include: { conditions: true, slaRules: true },
            },
          },
        },
      },
    });
  }

  public async findDefaultByType(
    organizationId: string,
    workflowType: any
  ): Promise<WorkflowTemplate | null> {
    return prisma.workflowTemplate.findFirst({
      where: {
        organizationId,
        workflowType,
        isActive: true,
        isDefault: true,
      },
      include: {
        versions: {
          where: { isPublished: true },
          orderBy: { versionNumber: 'desc' },
          take: 1,
          include: {
            steps: {
              orderBy: { stepOrder: 'asc' },
              include: { conditions: true },
            },
          },
        },
      },
    });
  }

  public async findMany(
    organizationId: string,
    query: WorkflowTemplateFilterQuery
  ): Promise<{ data: WorkflowTemplate[]; total: number }> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.WorkflowTemplateWhereInput = {
      organizationId,
      ...(query.workflowType && { workflowType: query.workflowType }),
      ...(query.category && { category: query.category }),
      ...(query.isActive !== undefined && { isActive: query.isActive }),
      ...(query.search && {
        OR: [
          { name: { contains: query.search } },
          { code: { contains: query.search } },
          { description: { contains: query.search } },
        ],
      }),
    };

    const [data, total] = await Promise.all([
      prisma.workflowTemplate.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          versions: {
            orderBy: { versionNumber: 'desc' },
            take: 1,
            include: { steps: { orderBy: { stepOrder: 'asc' } } },
          },
        },
      }),
      prisma.workflowTemplate.count({ where }),
    ]);

    return { data, total };
  }

  public async createTemplateWithInitialVersion(
    organizationId: string,
    dto: CreateWorkflowTemplateDto,
    creatorUserId?: string
  ): Promise<WorkflowTemplate> {
    return prisma.workflowTemplate.create({
      data: {
        organizationId,
        code: dto.code,
        name: dto.name,
        description: dto.description,
        workflowType: dto.workflowType,
        category: dto.category,
        isActive: dto.isActive ?? true,
        isDefault: dto.isDefault ?? false,
        currentVersion: 1,
        metadataJson: dto.metadataJson as Prisma.InputJsonValue,
        versions: {
          create: {
            versionNumber: 1,
            isPublished: true,
            changeNotes: dto.changeNotes || 'Initial published version',
            createdBy: creatorUserId,
            schemaDefinition: (dto.steps || []) as unknown as Prisma.InputJsonValue,
            steps: {
              create: (dto.steps || []).map((step) => ({
                stepOrder: step.stepOrder,
                name: step.name,
                description: step.description,
                stepType: step.stepType ?? 'APPROVAL',
                approvalMode: step.approvalMode ?? 'SINGLE',
                approverRole: step.approverRole,
                approverUserId: step.approverUserId,
                requiredApprovals: step.requiredApprovals ?? 1,
                weight: step.weight ?? 1.0,
                timeoutHours: step.timeoutHours,
                autoApproveTimeout: step.autoApproveTimeout ?? false,
                allowDelegation: step.allowDelegation ?? true,
                metadataJson: step.metadataJson as Prisma.InputJsonValue,
                conditions: step.conditions
                  ? {
                      create: step.conditions.map((c) => ({
                        field: c.field,
                        operator: c.operator,
                        value: c.value,
                        logicalOperator: c.logicalOperator ?? 'AND',
                        nextStepOrderOnTrue: c.nextStepOrderOnTrue,
                        nextStepOrderOnFalse: c.nextStepOrderOnFalse,
                      })),
                    }
                  : undefined,
              })),
            },
          },
        },
      },
      include: {
        versions: {
          include: {
            steps: {
              include: { conditions: true },
            },
          },
        },
      },
    });
  }

  public async updateTemplate(
    _organizationId: string,
    id: string,
    data: UpdateWorkflowTemplateDto
  ): Promise<WorkflowTemplate> {
    return prisma.workflowTemplate.update({
      where: { id },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.category !== undefined && { category: data.category }),
        ...(data.isActive !== undefined && { isActive: data.isActive }),
        ...(data.isDefault !== undefined && { isDefault: data.isDefault }),
        ...(data.metadataJson && { metadataJson: data.metadataJson as Prisma.InputJsonValue }),
      },
      include: {
        versions: {
          orderBy: { versionNumber: 'desc' },
          take: 1,
          include: { steps: true },
        },
      },
    });
  }

  public async createNewVersion(
    templateId: string,
    newVersionNumber: number,
    steps: CreateWorkflowStepInput[],
    changeNotes?: string,
    creatorUserId?: string,
    schemaDefinition?: Record<string, unknown>
  ): Promise<WorkflowTemplateVersion> {
    const version = await prisma.workflowTemplateVersion.create({
      data: {
        templateId,
        versionNumber: newVersionNumber,
        isPublished: true,
        changeNotes,
        createdBy: creatorUserId,
        schemaDefinition: (schemaDefinition || steps) as unknown as Prisma.InputJsonValue,
        steps: {
          create: steps.map((step) => ({
            stepOrder: step.stepOrder,
            name: step.name,
            description: step.description,
            stepType: step.stepType ?? 'APPROVAL',
            approvalMode: step.approvalMode ?? 'SINGLE',
            approverRole: step.approverRole,
            approverUserId: step.approverUserId,
            requiredApprovals: step.requiredApprovals ?? 1,
            weight: step.weight ?? 1.0,
            timeoutHours: step.timeoutHours,
            autoApproveTimeout: step.autoApproveTimeout ?? false,
            allowDelegation: step.allowDelegation ?? true,
            metadataJson: step.metadataJson as Prisma.InputJsonValue,
            conditions: step.conditions
              ? {
                  create: step.conditions.map((c) => ({
                    field: c.field,
                    operator: c.operator,
                    value: c.value,
                    logicalOperator: c.logicalOperator ?? 'AND',
                    nextStepOrderOnTrue: c.nextStepOrderOnTrue,
                    nextStepOrderOnFalse: c.nextStepOrderOnFalse,
                  })),
                }
              : undefined,
          })),
        },
      },
      include: {
        steps: {
          include: { conditions: true },
        },
      },
    });

    // Update currentVersion pointer on template
    await prisma.workflowTemplate.update({
      where: { id: templateId },
      data: { currentVersion: newVersionNumber },
    });

    return version;
  }

  public async findVersionById(versionId: string): Promise<WorkflowTemplateVersion | null> {
    return prisma.workflowTemplateVersion.findUnique({
      where: { id: versionId },
      include: {
        steps: {
          orderBy: { stepOrder: 'asc' },
          include: { conditions: true, slaRules: true },
        },
      },
    });
  }

  public async deleteTemplate(_organizationId: string, id: string): Promise<WorkflowTemplate> {
    return prisma.workflowTemplate.delete({
      where: { id },
    });
  }
}

export const workflowTemplatesRepository = new WorkflowTemplatesRepository();
