import { Prisma, WorkflowAuditEvent } from '@prisma/client';
import { prisma } from '../../config/database';
import { WorkflowAuditFilterQuery } from './workflow-audit.types';

export class WorkflowAuditRepository {
  public async findMany(
    organizationId: string,
    query: WorkflowAuditFilterQuery
  ): Promise<{ data: WorkflowAuditEvent[]; total: number }> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 50;
    const skip = (page - 1) * limit;

    const where: Prisma.WorkflowAuditEventWhereInput = {
      instance: { organizationId },
      ...(query.instanceId && { instanceId: query.instanceId }),
      ...(query.eventType && { eventType: query.eventType }),
      ...(query.actorId && { actorId: query.actorId }),
    };

    const [data, total] = await Promise.all([
      prisma.workflowAuditEvent.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          instance: true,
        },
      }),
      prisma.workflowAuditEvent.count({ where }),
    ]);

    return { data, total };
  }

  public async findById(
    organizationId: string,
    id: string
  ): Promise<WorkflowAuditEvent | null> {
    return prisma.workflowAuditEvent.findFirst({
      where: {
        id,
        instance: { organizationId },
      },
      include: {
        instance: true,
      },
    });
  }
}

export const workflowAuditRepository = new WorkflowAuditRepository();
