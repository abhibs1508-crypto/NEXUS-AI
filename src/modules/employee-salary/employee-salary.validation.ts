import { z } from 'zod';

export const employeeIdParamSchema = z.object({
  params: z.object({
    employeeId: z.string().uuid('Invalid employee ID'),
  }),
});

export const assignEmployeeSalarySchema = z.object({
  body: z.object({
    employeeId: z.string().uuid('Invalid employee ID'),
    salaryStructureId: z.string().uuid('Invalid salary structure ID'),
    annualCTC: z
      .number({ required_error: 'annualCTC is required' })
      .positive('Annual CTC must be greater than zero'),
    effectiveFrom: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'effectiveFrom must be in YYYY-MM-DD format'),
    effectiveTo: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'effectiveTo must be in YYYY-MM-DD format')
      .nullable()
      .optional(),
    reason: z.string().trim().max(500).nullable().optional(),
  }),
});

export const reviseEmployeeSalarySchema = z.object({
  params: z.object({
    employeeId: z.string().uuid('Invalid employee ID'),
  }),
  body: z
    .object({
      salaryStructureId: z.string().uuid('Invalid salary structure ID').optional(),
      annualCTC: z
        .number()
        .positive('Annual CTC must be greater than zero')
        .optional(),
      effectiveDate: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, 'effectiveDate must be in YYYY-MM-DD format'),
      effectiveTo: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, 'effectiveTo must be in YYYY-MM-DD format')
        .nullable()
        .optional(),
      reason: z.string().trim().max(500).nullable().optional(),
    })
    .refine((data) => data.salaryStructureId !== undefined || data.annualCTC !== undefined, {
      message: 'Either salaryStructureId or annualCTC must be provided for salary revision',
    }),
});
