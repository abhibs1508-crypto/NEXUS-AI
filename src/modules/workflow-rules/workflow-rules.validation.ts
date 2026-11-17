import { z } from 'zod';

export const workflowConditionInputSchema = z.object({
  field: z.string().min(1).max(100),
  operator: z.string().min(1).max(50),
  value: z.string(),
  logicalOperator: z.string().optional().default('AND'),
  nextStepOrderOnTrue: z.number().int().optional(),
  nextStepOrderOnFalse: z.number().int().optional(),
});

export const createWorkflowRuleSchema = z.object({
  templateId: z.string().uuid().optional(),
  name: z.string().min(2).max(200),
  description: z.string().max(500).optional(),
  triggerEvent: z.string().min(2).max(100),
  conditionExpression: z.string().min(1),
  actionType: z.string().min(1).max(100),
  actionPayload: z.record(z.any()).optional(),
  priority: z.number().int().optional().default(1),
  isActive: z.boolean().optional().default(true),
  conditions: z.array(workflowConditionInputSchema).optional(),
});

export const updateWorkflowRuleSchema = z.object({
  name: z.string().min(2).max(200).optional(),
  description: z.string().max(500).optional(),
  triggerEvent: z.string().min(2).max(100).optional(),
  conditionExpression: z.string().min(1).optional(),
  actionType: z.string().min(1).max(100).optional(),
  actionPayload: z.record(z.any()).optional(),
  priority: z.number().int().optional(),
  isActive: z.boolean().optional(),
});

export const evaluateWorkflowRuleSchema = z.object({
  ruleId: z.string().uuid().optional(),
  context: z.record(z.any()),
});

export const workflowRuleFilterQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
  templateId: z.string().optional(),
  triggerEvent: z.string().optional(),
  isActive: z.coerce.boolean().optional(),
});
