import {
  Prisma,
  WorkflowEscalation,
  WorkflowEscalationStatus,
} from '@prisma/client';
import { prisma } from '../../config/database';
import {
  TriggerEscalationDto,
  WorkflowEscalationFilterQuery,
} from './workflow-escalations.types';

export class WorkflowEscalationsRepository {
  public async findById(id: string): Promise<WorkflowEscalation | null> {
    return prisma.workflowEscalation.findUnique({
      where: { id },
      include: {
        instance: true,
        instanceStep: true,
      },
    });
  }

  public async findMany(
    organizationId: string,
    query: WorkflowEscalationFilterQuery
  ): Promise<{ data: WorkflowEscalation[]; total: number }> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.WorkflowEscalationWhereInput = {
      instance: { organizationId },
      ...(query.instanceId && { instanceId: query.instanceId }),
      ...(query.status && { status: query.status }),
      ...(query.escalationType && { escalationType: query.escalationType }),
      ...(query.escalateToRole && { escalateToRole: query.escalateToRole }),
    };

    const [data, total] = await Promise.all([
      prisma.workflowEscalation.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          instance: true,
          instanceStep: true,
        },
      }),
      prisma.workflowEscalation.count({ where }),
    ]);

    return { data, total };
  }

  public async createEscalation(dto: TriggerEscalationDto): Promise<WorkflowEscalation> {
    return prisma.workflowEscalation.create({
      data: {
        instanceId: dto.instanceId,
        instanceStepId: dto.instanceStepId,
        escalationType: dto.escalationType ?? 'TIME_BASED',
        status: WorkflowEscalationStatus.TRIGGERED,
        triggerAfterMinutes: dto.triggerAfterMinutes ?? 2880,
        escalateToRole: dto.escalateToRole,
        escalateToUserId: dto.escalateToUserId,
        reason: dto.reason,
        triggeredAt: new Date(),
      },
      include: {
        instance: true,
      },
    });
  }

  public async resolveEscalation(
    id: string,
    notes: string
  ): Promise<WorkflowEscalation> {
    return prisma.workflowEscalation.update({
      where: { id },
      data: {
        status: WorkflowEscalationStatus.RESOLVED,
        resolvedAt: new Date(),
        notes,
      },
      include: {
        instance: true,
      },
    });
  }
}

export const workflowEscalationsRepository = new WorkflowEscalationsRepository();
