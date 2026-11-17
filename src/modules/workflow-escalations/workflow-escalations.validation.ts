import { z } from 'zod';
import { WorkflowEscalationStatus, WorkflowEscalationType } from '@prisma/client';

export const triggerEscalationSchema = z.object({
  instanceId: z.string().uuid(),
  instanceStepId: z.string().uuid().optional(),
  escalationType: z.nativeEnum(WorkflowEscalationType).optional().default(WorkflowEscalationType.TIME_BASED),
  escalateToRole: z.string().min(1).max(100),
  escalateToUserId: z.string().uuid().optional(),
  reason: z.string().min(3).max(500),
  triggerAfterMinutes: z.number().int().positive().optional().default(2880),
});

export const resolveEscalationSchema = z.object({
  notes: z.string().min(3),
});

export const workflowEscalationFilterQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
  instanceId: z.string().optional(),
  status: z.nativeEnum(WorkflowEscalationStatus).optional(),
  escalationType: z.nativeEnum(WorkflowEscalationType).optional(),
  escalateToRole: z.string().optional(),
});
