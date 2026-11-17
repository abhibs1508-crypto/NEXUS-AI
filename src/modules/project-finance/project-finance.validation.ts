import { z } from 'zod';

export const createExpenseSchema = z.object({
  body: z.object({
    projectId: z.string().uuid(),
    category: z.string().min(2).max(100),
    amount: z.number().positive(),
    description: z.string().optional(),
    expenseDate: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
  }),
});

export const createRevenueSchema = z.object({
  body: z.object({
    projectId: z.string().uuid(),
    milestoneId: z.string().uuid().optional(),
    invoiceAmount: z.number().positive(),
    receivedAmount: z.number().min(0).optional().default(0),
    invoiceDate: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
  }),
});

export const updateBudgetSchema = z.object({
  params: z.object({
    projectId: z.string().uuid(),
  }),
  body: z.object({
    plannedBudget: z.number().min(0),
  }),
});

export const projectFinanceQuerySchema = z.object({
  query: z.object({
    projectId: z.string().uuid().optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
  }),
});
