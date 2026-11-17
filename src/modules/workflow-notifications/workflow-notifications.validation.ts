import { z } from 'zod';
import { WorkflowNotificationType } from '@prisma/client';

export const workflowNotificationFilterQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
  recipientId: z.string().optional(),
  isRead: z.coerce.boolean().optional(),
  notificationType: z.nativeEnum(WorkflowNotificationType).optional(),
});
