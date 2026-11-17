import { z } from 'zod';
import { WorkflowDelegationStatus, WorkflowType } from '@prisma/client';

export const createWorkflowDelegationSchema = z.object({
  delegatorId: z.string().uuid().optional(),
  delegateId: z.string().uuid(),
  workflowType: z.nativeEnum(WorkflowType).optional(),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  reason: z.string().max(500).optional(),
});

export const revokeWorkflowDelegationSchema = z.object({
  reason: z.string().min(3).max(500),
});

export const workflowDelegationFilterQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
  delegatorId: z.string().optional(),
  delegateId: z.string().optional(),
  workflowType: z.nativeEnum(WorkflowType).optional(),
  status: z.nativeEnum(WorkflowDelegationStatus).optional(),
});
