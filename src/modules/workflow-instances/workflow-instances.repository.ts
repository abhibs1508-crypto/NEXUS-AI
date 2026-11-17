import {
  Prisma,
  WorkflowAuditEventType,
  WorkflowInstance,
  WorkflowSlaStatus,
  WorkflowStatus,
} from '@prisma/client';
import { prisma } from '../../config/database';
import { WorkflowInstanceFilterQuery } from './workflow-instances.types';

export class WorkflowInstancesRepository {
  public async findById(
    organizationId: string,
    id: string
  ): Promise<any> {
    return prisma.workflowInstance.findFirst({
      where: { id, organizationId },
      include: {
        template: true,
        version: true,
        steps: {
          orderBy: { stepOrder: 'asc' },
          include: {
            approvals: true,
            assignments: true,
          },
        },
        approvals: {
          orderBy: { createdAt: 'desc' },
        },
        escalations: {
          orderBy: { createdAt: 'desc' },
        },
        comments: {
          orderBy: { createdAt: 'desc' },
        },
        auditEvents: {
          orderBy: { createdAt: 'desc' },
        },
        histories: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });
  }

  public async findByWorkflowNumber(
    organizationId: string,
    workflowNumber: string
  ): Promise<WorkflowInstance | null> {
    return prisma.workflowInstance.findFirst({
      where: { organizationId, workflowNumber },
      include: {
        steps: {
          orderBy: { stepOrder: 'asc' },
          include: { approvals: true },
        },
      },
    });
  }

  public async findByTargetEntity(
    organizationId: string,
    targetEntity: string,
    targetEntityId: string
  ): Promise<WorkflowInstance | null> {
    return prisma.workflowInstance.findFirst({
      where: { organizationId, targetEntity, targetEntityId },
      orderBy: { createdAt: 'desc' },
      include: {
        steps: {
          orderBy: { stepOrder: 'asc' },
          include: { approvals: true },
        },
        approvals: true,
      },
    });
  }

  public async findMany(
    organizationId: string,
    query: WorkflowInstanceFilterQuery
  ): Promise<{ data: WorkflowInstance[]; total: number }> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.WorkflowInstanceWhereInput = {
      organizationId,
      ...(query.workflowType && { workflowType: query.workflowType }),
      ...(query.status && { status: query.status }),
      ...(query.slaStatus && { slaStatus: query.slaStatus }),
      ...(query.requesterId && { requesterId: query.requesterId }),
      ...(query.targetEntity && { targetEntity: query.targetEntity }),
      ...(query.targetEntityId && { targetEntityId: query.targetEntityId }),
      ...(query.search && {
        OR: [
          { workflowNumber: { contains: query.search } },
          { title: { contains: query.search } },
        ],
      }),
    };

    const [data, total] = await Promise.all([
      prisma.workflowInstance.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          steps: {
            orderBy: { stepOrder: 'asc' },
            include: { approvals: true },
          },
        },
      }),
      prisma.workflowInstance.count({ where }),
    ]);

    return { data, total };
  }

  public async createInstance(data: {
    organizationId: string;
    templateId: string;
    versionId: string;
    workflowNumber: string;
    title: string;
    workflowType: any;
    priority?: string;
    requesterId: string;
    targetEntity: string;
    targetEntityId: string;
    payloadJson?: Prisma.InputJsonValue;
    contextData?: Prisma.InputJsonValue;
    slaDueAt?: Date;
    steps: Array<{
      stepOrder: number;
      name: string;
      stepType: any;
      approvalMode: any;
      status: any;
      dueAt?: Date;
      executionData?: Prisma.InputJsonValue;
      approvals?: Array<{
        approverId: string;
        approverRole?: string;
        weight?: number;
      }>;
    }>;
  }): Promise<WorkflowInstance> {
    return prisma.workflowInstance.create({
      data: {
        organizationId: data.organizationId,
        templateId: data.templateId,
        versionId: data.versionId,
        workflowNumber: data.workflowNumber,
        title: data.title,
        workflowType: data.workflowType,
        status: WorkflowStatus.SUBMITTED,
        priority: data.priority || 'MEDIUM',
        requesterId: data.requesterId,
        targetEntity: data.targetEntity,
        targetEntityId: data.targetEntityId,
        currentStepOrder: 1,
        payloadJson: data.payloadJson,
        contextData: data.contextData,
        slaStatus: WorkflowSlaStatus.WITHIN_SLA,
        slaDueAt: data.slaDueAt,
        steps: {
          create: data.steps.map((s) => ({
            stepOrder: s.stepOrder,
            name: s.name,
            stepType: s.stepType,
            approvalMode: s.approvalMode,
            status: s.status,
            dueAt: s.dueAt,
            executionData: s.executionData,
            approvals: s.approvals
              ? {
                  create: s.approvals.map((a) => ({
                    approverId: a.approverId,
                    approverRole: a.approverRole,
                    weight: a.weight ?? 1.0,
                    instanceId: '', // Prisma connects parent instance automatically via relation
                  })),
                }
              : undefined,
          })),
        },
      },
      include: {
        steps: {
          include: { approvals: true },
        },
      },
    });
  }

  public async updateInstanceStatus(
    id: string,
    status: WorkflowStatus,
    data?: {
      currentStepOrder?: number;
      completedAt?: Date;
      cancelledAt?: Date;
      cancelledReason?: string;
      slaStatus?: WorkflowSlaStatus;
    }
  ): Promise<WorkflowInstance> {
    return prisma.workflowInstance.update({
      where: { id },
      data: {
        status,
        ...(data?.currentStepOrder !== undefined && { currentStepOrder: data.currentStepOrder }),
        ...(data?.completedAt !== undefined && { completedAt: data.completedAt }),
        ...(data?.cancelledAt !== undefined && { cancelledAt: data.cancelledAt }),
        ...(data?.cancelledReason !== undefined && { cancelledReason: data.cancelledReason }),
        ...(data?.slaStatus !== undefined && { slaStatus: data.slaStatus }),
      },
    });
  }

  public async addComment(data: {
    instanceId: string;
    authorId: string;
    authorRole?: string;
    commentText: string;
    attachmentsJson?: Prisma.InputJsonValue;
    mentionedUserIds?: Prisma.InputJsonValue;
    isInternalOnly?: boolean;
  }) {
    return prisma.workflowComment.create({
      data: {
        instanceId: data.instanceId,
        authorId: data.authorId,
        authorRole: data.authorRole,
        commentText: data.commentText,
        attachmentsJson: data.attachmentsJson,
        mentionedUserIds: data.mentionedUserIds,
        isInternalOnly: data.isInternalOnly ?? false,
      },
    });
  }

  public async recordHistory(data: {
    instanceId: string;
    fromStatus: WorkflowStatus;
    toStatus: WorkflowStatus;
    triggeredBy: string;
    action: string;
    comment?: string;
    metadataJson?: Prisma.InputJsonValue;
  }) {
    return prisma.workflowHistory.create({
      data: {
        instanceId: data.instanceId,
        fromStatus: data.fromStatus,
        toStatus: data.toStatus,
        triggeredBy: data.triggeredBy,
        action: data.action,
        comment: data.comment,
        metadataJson: data.metadataJson,
      },
    });
  }

  public async recordAuditEvent(data: {
    instanceId: string;
    eventType: WorkflowAuditEventType;
    actorId: string;
    actorRole?: string;
    stepOrder?: number;
    detailsJson?: Prisma.InputJsonValue;
    ipAddress?: string;
    userAgent?: string;
  }) {
    return prisma.workflowAuditEvent.create({
      data: {
        instanceId: data.instanceId,
        eventType: data.eventType,
        actorId: data.actorId,
        actorRole: data.actorRole,
        stepOrder: data.stepOrder,
        detailsJson: data.detailsJson,
        ipAddress: data.ipAddress,
        userAgent: data.userAgent,
      },
    });
  }
}

export const workflowInstancesRepository = new WorkflowInstancesRepository();
