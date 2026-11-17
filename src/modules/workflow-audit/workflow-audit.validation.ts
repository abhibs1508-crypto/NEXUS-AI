import { z } from 'zod';
import { WorkflowAuditEventType } from '@prisma/client';

export const workflowAuditFilterQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(50),
  instanceId: z.string().optional(),
  eventType: z.nativeEnum(WorkflowAuditEventType).optional(),
  actorId: z.string().optional(),
});
