import {
  Prisma,
  WorkflowApproval,
  WorkflowApprovalDecision,
  WorkflowInstanceStep,
} from '@prisma/client';
import { prisma } from '../../config/database';
import { PendingApprovalsFilterQuery } from './workflow-approvals.types';

export class WorkflowApprovalsRepository {
  public async findById(id: string): Promise<WorkflowApproval | null> {
    return prisma.workflowApproval.findUnique({
      where: { id },
      include: {
        instance: true,
        instanceStep: {
          include: {
            approvals: true,
            step: true,
          },
        },
      },
    });
  }

  public async findPendingApprovals(
    organizationId: string,
    query: PendingApprovalsFilterQuery
  ): Promise<{ data: WorkflowApproval[]; total: number }> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.WorkflowApprovalWhereInput = {
      decision: WorkflowApprovalDecision.PENDING,
      instance: {
        organizationId,
        ...(query.workflowType && { workflowType: query.workflowType as any }),
      },
      ...(query.approverId && { approverId: query.approverId }),
      ...(query.instanceId && { instanceId: query.instanceId }),
    };

    const [data, total] = await Promise.all([
      prisma.workflowApproval.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          instance: true,
          instanceStep: true,
        },
      }),
      prisma.workflowApproval.count({ where }),
    ]);

    return { data, total };
  }

  public async updateApproval(
    id: string,
    data: {
      decision: WorkflowApprovalDecision;
      comments?: string;
      weight?: number;
      decidedAt: Date;
      ipAddress?: string;
      isDelegated?: boolean;
      originalApproverId?: string;
    }
  ): Promise<WorkflowApproval> {
    return prisma.workflowApproval.update({
      where: { id },
      data: {
        decision: data.decision,
        comments: data.comments,
        ...(data.weight !== undefined && { weight: data.weight }),
        decidedAt: data.decidedAt,
        ipAddress: data.ipAddress,
        ...(data.isDelegated !== undefined && { isDelegated: data.isDelegated }),
        ...(data.originalApproverId && { originalApproverId: data.originalApproverId }),
      },
      include: {
        instance: true,
        instanceStep: {
          include: {
            approvals: true,
            step: true,
          },
        },
      },
    });
  }

  public async updateStepStatus(
    stepId: string,
    status: any,
    completedAt?: Date
  ): Promise<WorkflowInstanceStep> {
    return prisma.workflowInstanceStep.update({
      where: { id: stepId },
      data: {
        status,
        ...(completedAt && { completedAt }),
      },
    });
  }
}

export const workflowApprovalsRepository = new WorkflowApprovalsRepository();
