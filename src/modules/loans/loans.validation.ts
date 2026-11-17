import { z } from 'zod';
import { LoanStatus } from './loans.types';

const statusValues = Object.values(LoanStatus) as [string, ...string[]];

export const loanIdParamSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid loan ID'),
  }),
});

export const listLoansQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(20),
    employeeId: z.string().uuid('Invalid employee ID filter').optional(),
    status: z.enum(statusValues).optional(),
  }),
});

export const createLoanSchema = z.object({
  body: z.object({
    employeeId: z.string().uuid('Invalid employee ID'),
    title: z.string().trim().min(2).max(150),
    principalAmount: z.number().positive('Principal amount must be positive'),
    interestPercentage: z.number().min(0).max(100).optional().default(0),
    monthlyDeduction: z
      .number()
      .positive('Monthly deduction EMI must be positive'),
    startDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'startDate must be in YYYY-MM-DD format'),
    endDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'endDate must be in YYYY-MM-DD format')
      .nullable()
      .optional(),
  }),
});

export const updateLoanSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid loan ID'),
  }),
  body: z
    .object({
      title: z.string().trim().min(2).max(150).optional(),
      monthlyDeduction: z.number().positive().optional(),
      remainingAmount: z.number().min(0).optional(),
      status: z.enum(statusValues).optional(),
      endDate: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, 'endDate must be in YYYY-MM-DD format')
        .nullable()
        .optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field must be provided for update',
    }),
});
