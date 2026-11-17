import { z } from 'zod';
import { WorkflowApprovalDecision } from '@prisma/client';

export const submitApprovalDecisionSchema = z.object({
  decision: z.nativeEnum(WorkflowApprovalDecision),
  comments: z.string().max(1000).optional(),
  weight: z.number().positive().optional(),
});

export const pendingApprovalsFilterQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
  workflowType: z.string().optional(),
  approverId: z.string().optional(),
  instanceId: z.string().optional(),
});
