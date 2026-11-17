import {
  WorkflowEscalationStatus,
  WorkflowEscalationType,
} from '@prisma/client';
export type { WorkflowEscalation } from '@prisma/client';

export interface TriggerEscalationDto {
  instanceId: string;
  instanceStepId?: string;
  escalationType?: WorkflowEscalationType;
  escalateToRole: string;
  escalateToUserId?: string;
  reason: string;
  triggerAfterMinutes?: number;
}

export interface ResolveEscalationDto {
  notes: string;
}

export interface WorkflowEscalationFilterQuery {
  page?: number;
  limit?: number;
  instanceId?: string;
  status?: WorkflowEscalationStatus;
  escalationType?: WorkflowEscalationType;
  escalateToRole?: string;
}
