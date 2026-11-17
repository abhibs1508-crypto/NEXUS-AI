import { WorkflowAssignment, WorkflowInstanceStep } from '@prisma/client';
import { prisma } from '../../config/database';
import { AssignStepDto } from './workflow-instance-steps.types';

export class WorkflowInstanceStepsRepository {
  public async findById(id: string): Promise<WorkflowInstanceStep | null> {
    return prisma.workflowInstanceStep.findUnique({
      where: { id },
      include: {
        instance: true,
        approvals: true,
        assignments: true,
        escalations: true,
      },
    });
  }

  public async findByInstanceId(instanceId: string): Promise<WorkflowInstanceStep[]> {
    return prisma.workflowInstanceStep.findMany({
      where: { instanceId },
      orderBy: { stepOrder: 'asc' },
      include: {
        approvals: true,
        assignments: true,
        escalations: true,
      },
    });
  }

  public async createAssignment(
    instanceId: string,
    instanceStepId: string,
    dto: AssignStepDto
  ): Promise<WorkflowAssignment> {
    return prisma.workflowAssignment.create({
      data: {
        instanceId,
        instanceStepId,
        assigneeId: dto.assigneeId,
        assigneeRole: dto.assigneeRole,
        assignmentType: dto.assignmentType || 'PRIMARY',
        status: 'ASSIGNED',
      },
    });
  }

  public async claimAssignment(assignmentId: string): Promise<WorkflowAssignment> {
    return prisma.workflowAssignment.update({
      where: { id: assignmentId },
      data: { status: 'CLAIMED' },
    });
  }
}

export const workflowInstanceStepsRepository = new WorkflowInstanceStepsRepository();
