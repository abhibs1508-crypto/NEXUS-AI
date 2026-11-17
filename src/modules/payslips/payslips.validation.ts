import { z } from 'zod';

export const payslipIdParamSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid payslip ID'),
  }),
});

export const listPayslipsQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(20),
    year: z.coerce.number().int().min(2000).max(2100).optional(),
    month: z.coerce.number().int().min(1).max(12).optional(),
  }),
});
