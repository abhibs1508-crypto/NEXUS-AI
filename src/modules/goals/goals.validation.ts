import { z } from 'zod';

export const createGoalSchema = z.object({
  body: z.object({
    employeeId: z.string().uuid('Invalid employee ID format'),
    departmentId: z.string().uuid('Invalid department ID format').optional(),
    teamId: z.string().uuid('Invalid team ID format').optional(),
    title: z.string().min(2, 'Title must be at least 2 characters').max(150),
    description: z.string().max(500).optional(),
    goalType: z.enum(['INDIVIDUAL', 'TEAM', 'DEPARTMENT', 'ORGANIZATION']).optional(),
    targetValue: z.number().positive('Target value must be positive'),
    currentValue: z.number().min(0, 'Current value cannot be negative').optional(),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'startDate must be YYYY-MM-DD'),
    dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'dueDate must be YYYY-MM-DD'),
  }),
});

export const updateGoalSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid goal ID format'),
  }),
  body: z.object({
    title: z.string().min(2).max(150).optional(),
    description: z.string().max(500).optional(),
    targetValue: z.number().positive().optional(),
    currentValue: z.number().min(0).optional(),
    status: z.enum(['DRAFT', 'ACTIVE', 'ON_TRACK', 'AT_RISK', 'COMPLETED', 'CANCELLED']).optional(),
    dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'dueDate must be YYYY-MM-DD').optional(),
  }),
});

export const updateGoalProgressSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid goal ID format'),
  }),
  body: z.object({
    currentValue: z.number().min(0).optional(),
    progressPercentage: z.number().min(0).max(100).optional(),
    comment: z.string().min(1, 'Comment is required').max(500),
  }),
});

export const getGoalByIdSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid goal ID format'),
  }),
});

export const listGoalsQuerySchema = z.object({
  query: z.object({
    employeeId: z.string().uuid().optional(),
    departmentId: z.string().uuid().optional(),
    teamId: z.string().uuid().optional(),
    goalType: z.enum(['INDIVIDUAL', 'TEAM', 'DEPARTMENT', 'ORGANIZATION']).optional(),
    status: z.enum(['DRAFT', 'ACTIVE', 'ON_TRACK', 'AT_RISK', 'COMPLETED', 'CANCELLED']).optional(),
    page: z.coerce.number().int().positive().optional().default(1),
    limit: z.coerce.number().int().positive().max(100).optional().default(20),
  }),
});
