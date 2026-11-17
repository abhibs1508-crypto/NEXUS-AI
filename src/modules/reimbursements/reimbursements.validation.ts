import { z } from 'zod';
import { ReimbursementStatus } from './reimbursements.types';

const statusValues = Object.values(ReimbursementStatus) as [string, ...string[]];

export const reimbursementIdParamSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid reimbursement ID'),
  }),
});

export const listReimbursementsQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(20),
    employeeId: z.string().uuid('Invalid employee ID filter').optional(),
    status: z.enum(statusValues).optional(),
    category: z.string().trim().optional(),
  }),
});

export const createReimbursementSchema = z.object({
  body: z.object({
    employeeId: z.string().uuid('Invalid employee ID').optional(),
    title: z.string().trim().min(2).max(150),
    category: z.string().trim().min(2).max(100),
    amount: z.number().positive('Reimbursement amount must be greater than zero'),
    receiptUrl: z.string().trim().url().nullable().optional(),
    reason: z.string().trim().max(500).nullable().optional(),
  }),
});

export const reviewReimbursementSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid reimbursement ID'),
  }),
  body: z
    .object({
      reviewComment: z.string().trim().max(500).nullable().optional(),
    })
    .optional()
    .default({}),
});
