import { Prisma, WorkflowSlaRule } from '@prisma/client';
import { prisma } from '../../config/database';
import {
  CreateWorkflowSlaRuleDto,
  UpdateWorkflowSlaRuleDto,
  WorkflowSlaRuleFilterQuery,
} from './workflow-sla.types';

export class WorkflowSlaRepository {
  public async findById(
    organizationId: string,
    id: string
  ): Promise<WorkflowSlaRule | null> {
    return prisma.workflowSlaRule.findFirst({
      where: { id, organizationId },
    });
  }

  public async findRuleForType(
    organizationId: string,
    workflowType: any
  ): Promise<WorkflowSlaRule | null> {
    return prisma.workflowSlaRule.findFirst({
      where: {
        organizationId,
        workflowType,
        isActive: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  public async findMany(
    organizationId: string,
    query: WorkflowSlaRuleFilterQuery
  ): Promise<{ data: WorkflowSlaRule[]; total: number }> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.WorkflowSlaRuleWhereInput = {
      organizationId,
      ...(query.workflowType && { workflowType: query.workflowType }),
      ...(query.isActive !== undefined && { isActive: query.isActive }),
    };

    const [data, total] = await Promise.all([
      prisma.workflowSlaRule.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.workflowSlaRule.count({ where }),
    ]);

    return { data, total };
  }

  public async createRule(
    organizationId: string,
    dto: CreateWorkflowSlaRuleDto
  ): Promise<WorkflowSlaRule> {
    return prisma.workflowSlaRule.create({
      data: {
        organizationId,
        templateId: dto.templateId,
        stepId: dto.stepId,
        name: dto.name,
        workflowType: dto.workflowType,
        priority: dto.priority ?? 'ALL',
        maxDurationMinutes: dto.maxDurationMinutes,
        warningThresholdPercent: dto.warningThresholdPercent ?? 80,
        breachAction: dto.breachAction ?? 'ESCALATE',
        escalateToRole: dto.escalateToRole,
        isActive: dto.isActive ?? true,
      },
    });
  }

  public async updateRule(
    _organizationId: string,
    id: string,
    dto: UpdateWorkflowSlaRuleDto
  ): Promise<WorkflowSlaRule> {
    return prisma.workflowSlaRule.update({
      where: { id },
      data: {
        ...(dto.name && { name: dto.name }),
        ...(dto.priority && { priority: dto.priority }),
        ...(dto.maxDurationMinutes !== undefined && { maxDurationMinutes: dto.maxDurationMinutes }),
        ...(dto.warningThresholdPercent !== undefined && {
          warningThresholdPercent: dto.warningThresholdPercent,
        }),
        ...(dto.breachAction && { breachAction: dto.breachAction }),
        ...(dto.escalateToRole !== undefined && { escalateToRole: dto.escalateToRole }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
      },
    });
  }
}

export const workflowSlaRepository = new WorkflowSlaRepository();
