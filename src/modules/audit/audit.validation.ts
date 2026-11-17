import { z } from 'zod';

export const listAuditLogsQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(20),
    action: z.string().trim().max(100).optional(),
    resource: z.string().trim().max(100).optional(),
    userId: z.string().uuid('Invalid user ID filter').optional(),
  }),
});
