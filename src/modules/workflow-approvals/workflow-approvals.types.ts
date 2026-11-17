import {
  WorkflowApproval,
  WorkflowApprovalDecision,
  WorkflowStepStatus,
} from '@prisma/client';

export interface SubmitApprovalDecisionDto {
  decision: WorkflowApprovalDecision;
  comments?: string;
  weight?: number;
}

export interface PendingApprovalsFilterQuery {
  page?: number;
  limit?: number;
  workflowType?: string;
  approverId?: string;
  instanceId?: string;
}

export interface WorkflowApprovalResult {
  approval: WorkflowApproval;
  stepStatus: WorkflowStepStatus;
  instanceStatus: string;
  isStepCompleted: boolean;
  isInstanceCompleted: boolean;
  isRejected: boolean;
  nextStepOrder?: number;
}
