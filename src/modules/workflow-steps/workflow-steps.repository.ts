import { Prisma, WorkflowStep } from '@prisma/client';
import { prisma } from '../../config/database';
import { CreateStepDto, UpdateStepDto } from './workflow-steps.types';

export class WorkflowStepsRepository {
  public async findById(id: string): Promise<WorkflowStep | null> {
    return prisma.workflowStep.findUnique({
      where: { id },
      include: {
        conditions: true,
        version: {
          include: { template: true },
        },
      },
    });
  }

  public async findByVersionId(versionId: string): Promise<WorkflowStep[]> {
    return prisma.workflowStep.findMany({
      where: { versionId },
      orderBy: { stepOrder: 'asc' },
      include: { conditions: true },
    });
  }

  public async createStep(dto: CreateStepDto): Promise<WorkflowStep> {
    return prisma.workflowStep.create({
      data: {
        versionId: dto.versionId,
        stepOrder: dto.stepOrder,
        name: dto.name,
        description: dto.description,
        stepType: dto.stepType ?? 'APPROVAL',
        approvalMode: dto.approvalMode ?? 'SINGLE',
        approverRole: dto.approverRole,
        approverUserId: dto.approverUserId,
        requiredApprovals: dto.requiredApprovals ?? 1,
        weight: dto.weight ?? 1.0,
        timeoutHours: dto.timeoutHours,
        autoApproveTimeout: dto.autoApproveTimeout ?? false,
        allowDelegation: dto.allowDelegation ?? true,
        metadataJson: dto.metadataJson as Prisma.InputJsonValue,
      },
      include: { conditions: true },
    });
  }

  public async updateStep(id: string, dto: UpdateStepDto): Promise<WorkflowStep> {
    return prisma.workflowStep.update({
      where: { id },
      data: {
        ...(dto.name && { name: dto.name }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.stepType && { stepType: dto.stepType }),
        ...(dto.approvalMode && { approvalMode: dto.approvalMode }),
        ...(dto.approverRole !== undefined && { approverRole: dto.approverRole }),
        ...(dto.approverUserId !== undefined && { approverUserId: dto.approverUserId }),
        ...(dto.requiredApprovals !== undefined && { requiredApprovals: dto.requiredApprovals }),
        ...(dto.weight !== undefined && { weight: dto.weight }),
        ...(dto.timeoutHours !== undefined && { timeoutHours: dto.timeoutHours }),
        ...(dto.autoApproveTimeout !== undefined && { autoApproveTimeout: dto.autoApproveTimeout }),
        ...(dto.allowDelegation !== undefined && { allowDelegation: dto.allowDelegation }),
        ...(dto.metadataJson && { metadataJson: dto.metadataJson as Prisma.InputJsonValue }),
      },
      include: { conditions: true },
    });
  }

  public async deleteStep(id: string): Promise<WorkflowStep> {
    return prisma.workflowStep.delete({
      where: { id },
    });
  }
}

export const workflowStepsRepository = new WorkflowStepsRepository();
