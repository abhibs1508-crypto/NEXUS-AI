export type { WorkflowRule } from '@prisma/client';

export interface WorkflowConditionInput {
  field: string;
  operator: string;
  value: string;
  logicalOperator?: string;
  nextStepOrderOnTrue?: number;
  nextStepOrderOnFalse?: number;
}

export interface CreateWorkflowRuleDto {
  templateId?: string;
  name: string;
  description?: string;
  triggerEvent: string;
  conditionExpression: string;
  actionType: string;
  actionPayload?: Record<string, unknown>;
  priority?: number;
  isActive?: boolean;
  conditions?: WorkflowConditionInput[];
}

export interface UpdateWorkflowRuleDto {
  name?: string;
  description?: string;
  triggerEvent?: string;
  conditionExpression?: string;
  actionType?: string;
  actionPayload?: Record<string, unknown>;
  priority?: number;
  isActive?: boolean;
}

export interface EvaluateWorkflowRuleDto {
  ruleId?: string;
  context: {
    amount?: number;
    department?: string;
    designation?: string;
    location?: string;
    employmentType?: string;
    riskLevel?: string;
    documentClassification?: string;
    performanceRating?: number;
    customMetadata?: Record<string, unknown>;
    [key: string]: unknown;
  };
}

export interface WorkflowRuleFilterQuery {
  page?: number;
  limit?: number;
  templateId?: string;
  triggerEvent?: string;
  isActive?: boolean;
}
