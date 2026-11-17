import { z } from 'zod';

export const createObjectiveSchema = z.object({
  body: z.object({
    employeeId: z.string().uuid('Invalid employee ID format'),
    title: z.string().min(2, 'Title must be at least 2 characters').max(150),
    description: z.string().max(500).optional(),
    quarter: z.number().int().min(1).max(4),
    year: z.number().int().min(2020).max(2100),
    keyResults: z
      .array(
        z.object({
          title: z.string().min(2).max(150),
          targetValue: z.number().positive(),
          currentValue: z.number().min(0).optional(),
        })
      )
      .optional(),
  }),
});

export const getObjectiveByIdSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid objective ID format'),
  }),
});

export const addKeyResultSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid objective ID format'),
  }),
  body: z.object({
    title: z.string().min(2).max(150),
    targetValue: z.number().positive('Target value must be positive'),
    currentValue: z.number().min(0).optional(),
  }),
});

export const updateKeyResultSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid key result ID format'),
  }),
  body: z.object({
    currentValue: z.number().min(0, 'Current value cannot be negative'),
    status: z.enum(['ACTIVE', 'COMPLETED', 'CANCELLED']).optional(),
  }),
});

export const listObjectivesQuerySchema = z.object({
  query: z.object({
    employeeId: z.string().uuid().optional(),
    quarter: z.coerce.number().int().min(1).max(4).optional(),
    year: z.coerce.number().int().min(2020).max(2100).optional(),
    status: z.enum(['ACTIVE', 'COMPLETED', 'CANCELLED']).optional(),
    page: z.coerce.number().int().positive().optional().default(1),
    limit: z.coerce.number().int().positive().max(100).optional().default(20),
  }),
});
