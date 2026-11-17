import { z } from 'zod';
import { PayrollCycleStatus } from './payroll-cycles.types';

const statusValues = Object.values(PayrollCycleStatus) as [string, ...string[]];

export const payrollCycleIdParamSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid payroll cycle ID'),
  }),
});

export const listPayrollCyclesQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(20),
    year: z.coerce.number().int().min(2000).max(2100).optional(),
    status: z.enum(statusValues).optional(),
  }),
});

export const createPayrollCycleSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(150),
    month: z.number().int().min(1).max(12),
    year: z.number().int().min(2000).max(2100),
    startDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'startDate must be in YYYY-MM-DD format'),
    endDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'endDate must be in YYYY-MM-DD format'),
  }),
});

export const updatePayrollCycleSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid payroll cycle ID'),
  }),
  body: z
    .object({
      name: z.string().trim().min(2).max(150).optional(),
      startDate: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, 'startDate must be in YYYY-MM-DD format')
        .optional(),
      endDate: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, 'endDate must be in YYYY-MM-DD format')
        .optional(),
      status: z.enum(statusValues).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field must be provided for update',
    }),
});
