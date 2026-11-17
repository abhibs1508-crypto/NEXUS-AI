import { z } from 'zod';
import { WorkflowType } from '@prisma/client';

export const createWorkflowSlaRuleSchema = z.object({
  templateId: z.string().uuid().optional(),
  stepId: z.string().uuid().optional(),
  name: z.string().min(2).max(200),
  workflowType: z.nativeEnum(WorkflowType).optional(),
  priority: z.string().max(50).optional().default('ALL'),
  maxDurationMinutes: z.number().int().positive(),
  warningThresholdPercent: z.number().int().min(1).max(99).optional().default(80),
  breachAction: z.string().max(100).optional().default('ESCALATE'),
  escalateToRole: z.string().max(100).optional(),
  isActive: z.boolean().optional().default(true),
});

export const updateWorkflowSlaRuleSchema = z.object({
  name: z.string().min(2).max(200).optional(),
  priority: z.string().max(50).optional(),
  maxDurationMinutes: z.number().int().positive().optional(),
  warningThresholdPercent: z.number().int().min(1).max(99).optional(),
  breachAction: z.string().max(100).optional(),
  escalateToRole: z.string().max(100).optional(),
  isActive: z.boolean().optional(),
});

export const workflowSlaRuleFilterQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
  workflowType: z.nativeEnum(WorkflowType).optional(),
  isActive: z.coerce.boolean().optional(),
});
