import {
  WorkflowInstance,
  WorkflowInstanceStep,
  WorkflowSlaStatus,
  WorkflowStatus,
  WorkflowType,
} from '@prisma/client';

export interface CreateWorkflowInstanceDto {
  templateId?: string;
  templateCode?: string;
  workflowType: WorkflowType;
  title: string;
  priority?: string; // LOW, MEDIUM, HIGH, URGENT
  targetEntity: string;
  targetEntityId: string;
  payloadJson?: Record<string, unknown>;
  contextData?: Record<string, unknown>;
  requesterId?: string;
}

export interface CancelWorkflowInstanceDto {
  reason: string;
}

export interface AddWorkflowCommentDto {
  commentText: string;
  attachmentsJson?: Record<string, unknown>;
  mentionedUserIds?: string[];
  isInternalOnly?: boolean;
}

export interface WorkflowInstanceFilterQuery {
  page?: number;
  limit?: number;
  workflowType?: WorkflowType;
  status?: WorkflowStatus;
  slaStatus?: WorkflowSlaStatus;
  requesterId?: string;
  targetEntity?: string;
  targetEntityId?: string;
  search?: string;
}

export interface WorkflowInstanceWithRelations extends WorkflowInstance {
  steps?: WorkflowInstanceStep[];
}
