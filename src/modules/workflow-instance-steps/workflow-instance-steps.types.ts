import { WorkflowAssignment, WorkflowInstanceStep } from '@prisma/client';

export interface AssignStepDto {
  assigneeId: string;
  assigneeRole?: string;
  assignmentType?: string; // PRIMARY, BACKUP, ESCALATED, DELEGATED
}

export type { WorkflowAssignment, WorkflowInstanceStep };
