import {
  WorkflowApprovalMode,
  WorkflowStep,
  WorkflowStepType,
} from '@prisma/client';

export interface CreateStepDto {
  versionId: string;
  stepOrder: number;
  name: string;
  description?: string;
  stepType?: WorkflowStepType;
  approvalMode?: WorkflowApprovalMode;
  approverRole?: string;
  approverUserId?: string;
  requiredApprovals?: number;
  weight?: number;
  timeoutHours?: number;
  autoApproveTimeout?: boolean;
  allowDelegation?: boolean;
  metadataJson?: Record<string, unknown>;
}

export interface UpdateStepDto {
  name?: string;
  description?: string;
  stepType?: WorkflowStepType;
  approvalMode?: WorkflowApprovalMode;
  approverRole?: string;
  approverUserId?: string;
  requiredApprovals?: number;
  weight?: number;
  timeoutHours?: number;
  autoApproveTimeout?: boolean;
  allowDelegation?: boolean;
  metadataJson?: Record<string, unknown>;
}

export type { WorkflowStep };
