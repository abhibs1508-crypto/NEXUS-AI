import {
  WorkflowApprovalMode,
  WorkflowStepType,
  WorkflowTemplate,
  WorkflowTemplateVersion,
  WorkflowType,
} from '@prisma/client';

export interface CreateWorkflowStepInput {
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
  conditions?: Array<{
    field: string;
    operator: string;
    value: string;
    logicalOperator?: string;
    nextStepOrderOnTrue?: number;
    nextStepOrderOnFalse?: number;
  }>;
}

export interface CreateWorkflowTemplateDto {
  code: string;
  name: string;
  description?: string;
  workflowType: WorkflowType;
  category?: string;
  isActive?: boolean;
  isDefault?: boolean;
  metadataJson?: Record<string, unknown>;
  steps?: CreateWorkflowStepInput[];
  changeNotes?: string;
}

export interface UpdateWorkflowTemplateDto {
  name?: string;
  description?: string;
  category?: string;
  isActive?: boolean;
  isDefault?: boolean;
  metadataJson?: Record<string, unknown>;
}

export interface CreateTemplateVersionDto {
  changeNotes?: string;
  steps?: CreateWorkflowStepInput[];
  schemaDefinition?: Record<string, unknown>;
}

export interface WorkflowTemplateFilterQuery {
  page?: number;
  limit?: number;
  search?: string;
  workflowType?: WorkflowType;
  category?: string;
  isActive?: boolean;
}

export interface WorkflowTemplateWithRelations extends WorkflowTemplate {
  versions?: WorkflowTemplateVersion[];
}
