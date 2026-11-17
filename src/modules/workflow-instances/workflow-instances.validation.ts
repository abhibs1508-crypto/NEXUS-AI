import { z } from 'zod';
import { WorkflowSlaStatus, WorkflowStatus, WorkflowType } from '@prisma/client';

export const createWorkflowInstanceSchema = z.object({
  templateId: z.string().uuid().optional(),
  templateCode: z.string().optional(),
  workflowType: z.nativeEnum(WorkflowType),
  title: z.string().min(2).max(255),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional().default('MEDIUM'),
  targetEntity: z.string().min(1).max(100),
  targetEntityId: z.string().min(1).max(100),
  payloadJson: z.record(z.any()).optional(),
  contextData: z.record(z.any()).optional(),
  requesterId: z.string().uuid().optional(),
});

export const cancelWorkflowInstanceSchema = z.object({
  reason: z.string().min(3).max(500),
});

export const addWorkflowCommentSchema = z.object({
  commentText: z.string().min(1),
  attachmentsJson: z.record(z.any()).optional(),
  mentionedUserIds: z.array(z.string()).optional(),
  isInternalOnly: z.boolean().optional().default(false),
});

export const workflowInstanceFilterQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
  workflowType: z.nativeEnum(WorkflowType).optional(),
  status: z.nativeEnum(WorkflowStatus).optional(),
  slaStatus: z.nativeEnum(WorkflowSlaStatus).optional(),
  requesterId: z.string().optional(),
  targetEntity: z.string().optional(),
  targetEntityId: z.string().optional(),
  search: z.string().optional(),
});
