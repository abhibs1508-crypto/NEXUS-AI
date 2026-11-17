import { WorkflowType } from '@prisma/client';
export type { WorkflowSlaRule } from '@prisma/client';

export interface CreateWorkflowSlaRuleDto {
  templateId?: string;
  stepId?: string;
  name: string;
  workflowType?: WorkflowType;
  priority?: string;
  maxDurationMinutes: number;
  warningThresholdPercent?: number;
  breachAction?: string;
  escalateToRole?: string;
  isActive?: boolean;
}

export interface UpdateWorkflowSlaRuleDto {
  name?: string;
  priority?: string;
  maxDurationMinutes?: number;
  warningThresholdPercent?: number;
  breachAction?: string;
  escalateToRole?: string;
  isActive?: boolean;
}

export interface WorkflowSlaRuleFilterQuery {
  page?: number;
  limit?: number;
  workflowType?: WorkflowType;
  isActive?: boolean;
}
