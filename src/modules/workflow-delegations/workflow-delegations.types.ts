import { WorkflowDelegationStatus, WorkflowType } from '@prisma/client';
export type { WorkflowDelegation } from '@prisma/client';

export interface CreateWorkflowDelegationDto {
  delegatorId?: string;
  delegateId: string;
  workflowType?: WorkflowType;
  startDate: string; // ISO string
  endDate: string; // ISO string
  reason?: string;
}

export interface RevokeWorkflowDelegationDto {
  reason: string;
}

export interface WorkflowDelegationFilterQuery {
  page?: number;
  limit?: number;
  delegatorId?: string;
  delegateId?: string;
  workflowType?: WorkflowType;
  status?: WorkflowDelegationStatus;
}
