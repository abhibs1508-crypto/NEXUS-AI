import { z } from 'zod';
import { WorkflowApprovalMode, WorkflowStepType, WorkflowType } from '@prisma/client';

export const createWorkflowStepSchema = z.object({
  stepOrder: z.number().int().positive(),
  name: z.string().min(1).max(200),
  description: z.string().max(500).optional(),
  stepType: z.nativeEnum(WorkflowStepType).optional().default(WorkflowStepType.APPROVAL),
  approvalMode: z.nativeEnum(WorkflowApprovalMode).optional().default(WorkflowApprovalMode.SINGLE),
  approverRole: z.string().max(100).optional(),
  approverUserId: z.string().uuid().optional(),
  requiredApprovals: z.number().int().positive().optional().default(1),
  weight: z.number().positive().optional().default(1.0),
  timeoutHours: z.number().int().positive().optional(),
  autoApproveTimeout: z.boolean().optional().default(false),
  allowDelegation: z.boolean().optional().default(true),
  metadataJson: z.record(z.any()).optional(),
  conditions: z
    .array(
      z.object({
        field: z.string().min(1),
        operator: z.string().min(1),
        value: z.string(),
        logicalOperator: z.string().optional().default('AND'),
        nextStepOrderOnTrue: z.number().int().optional(),
        nextStepOrderOnFalse: z.number().int().optional(),
      })
    )
    .optional(),
});

export const createWorkflowTemplateSchema = z.object({
  code: z
    .string()
    .min(2)
    .max(100)
    .regex(/^[A-Z0-9_-]+$/, 'Template code must contain uppercase alphanumeric characters, dashes, or underscores'),
  name: z.string().min(2).max(200),
  description: z.string().optional(),
  workflowType: z.nativeEnum(WorkflowType),
  category: z.string().max(100).optional(),
  isActive: z.boolean().optional().default(true),
  isDefault: z.boolean().optional().default(false),
  metadataJson: z.record(z.any()).optional(),
  steps: z.array(createWorkflowStepSchema).optional(),
  changeNotes: z.string().max(500).optional(),
});

export const updateWorkflowTemplateSchema = z.object({
  name: z.string().min(2).max(200).optional(),
  description: z.string().optional(),
  category: z.string().max(100).optional(),
  isActive: z.boolean().optional(),
  isDefault: z.boolean().optional(),
  metadataJson: z.record(z.any()).optional(),
});

export const createTemplateVersionSchema = z.object({
  changeNotes: z.string().max(500).optional(),
  steps: z.array(createWorkflowStepSchema).min(1, 'New template version must contain at least 1 step'),
  schemaDefinition: z.record(z.any()).optional(),
});

export const workflowTemplateFilterQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
  search: z.string().optional(),
  workflowType: z.nativeEnum(WorkflowType).optional(),
  category: z.string().optional(),
  isActive: z.coerce.boolean().optional(),
});
