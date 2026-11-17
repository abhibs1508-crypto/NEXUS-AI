import { z } from 'zod';

export const incrementSimulatorQuerySchema = z.object({
  query: z.object({
    percentage: z.coerce
      .number({ required_error: 'percentage is required' })
      .positive('percentage must be positive')
      .max(200, 'percentage cannot exceed 200%'),
    departmentId: z.string().uuid('Invalid department ID').optional(),
  }),
});
