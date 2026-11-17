import { z } from 'zod';

export const payrollCycleActionSchema = z.object({
  body: z.object({
    payrollCycleId: z.string().uuid('Invalid payroll cycle ID'),
  }),
});

export const payrollRunIdParamSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid payroll run ID'),
  }),
});

export const listPayrollRunsQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(20),
    payrollCycleId: z.string().uuid('Invalid payroll cycle ID filter').optional(),
    employeeId: z.string().uuid('Invalid employee ID filter').optional(),
    status: z.string().trim().optional(),
  }),
});
