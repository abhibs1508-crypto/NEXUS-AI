import { z } from 'zod';

export const assignStepSchema = z.object({
  assigneeId: z.string().uuid(),
  assigneeRole: z.string().max(100).optional(),
  assignmentType: z.string().max(50).optional().default('PRIMARY'),
});
