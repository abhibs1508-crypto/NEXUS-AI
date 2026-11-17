import { z } from 'zod';

export const workflowAnalyticsFilterQuerySchema = z.object({
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});
