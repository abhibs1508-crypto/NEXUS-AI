import {
  Prisma,
  WorkflowDelegation,
  WorkflowDelegationStatus,
} from '@prisma/client';
import { prisma } from '../../config/database';
import {
  CreateWorkflowDelegationDto,
  WorkflowDelegationFilterQuery,
} from './workflow-delegations.types';

export class WorkflowDelegationsRepository {
  public async findById(
    organizationId: string,
    id: string
  ): Promise<WorkflowDelegation | null> {
    return prisma.workflowDelegation.findFirst({
      where: { id, organizationId },
    });
  }

  public async findActiveDelegationsForDelegator(
    organizationId: string,
    delegatorId: string
  ): Promise<WorkflowDelegation[]> {
    const now = new Date();
    return prisma.workflowDelegation.findMany({
      where: {
        organizationId,
        delegatorId,
        status: WorkflowDelegationStatus.ACTIVE,
        startDate: { lte: now },
        endDate: { gte: now },
      },
    });
  }

  public async findMany(
    organizationId: string,
    query: WorkflowDelegationFilterQuery
  ): Promise<{ data: WorkflowDelegation[]; total: number }> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.WorkflowDelegationWhereInput = {
      organizationId,
      ...(query.delegatorId && { delegatorId: query.delegatorId }),
      ...(query.delegateId && { delegateId: query.delegateId }),
      ...(query.workflowType && { workflowType: query.workflowType }),
      ...(query.status && { status: query.status }),
    };

    const [data, total] = await Promise.all([
      prisma.workflowDelegation.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.workflowDelegation.count({ where }),
    ]);

    return { data, total };
  }

  public async createDelegation(
    organizationId: string,
    delegatorId: string,
    dto: CreateWorkflowDelegationDto
  ): Promise<WorkflowDelegation> {
    return prisma.workflowDelegation.create({
      data: {
        organizationId,
        delegatorId,
        delegateId: dto.delegateId,
        workflowType: dto.workflowType,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
        status: WorkflowDelegationStatus.ACTIVE,
        reason: dto.reason,
      },
    });
  }

  public async revokeDelegation(
    id: string,
    revokedReason: string
  ): Promise<WorkflowDelegation> {
    return prisma.workflowDelegation.update({
      where: { id },
      data: {
        status: WorkflowDelegationStatus.REVOKED,
        revokedAt: new Date(),
        revokedReason,
      },
    });
  }
}

export const workflowDelegationsRepository = new WorkflowDelegationsRepository();
