import { z } from 'zod';

export const createDesignationSchema = z.object({
  body: z.object({
    title: z
      .string()
      .trim()
      .min(2, 'Designation title must be at least 2 characters')
      .max(150),
    level: z.coerce.number().int().min(1).max(20).optional().default(1),
    description: z.string().trim().max(500).optional(),
  }),
});

export const updateDesignationSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid designation ID'),
  }),
  body: z.object({
    title: z.string().trim().min(2).max(150).optional(),
    level: z.coerce.number().int().min(1).max(20).optional(),
    description: z.string().trim().max(500).nullable().optional(),
  }),
});

export const designationIdParamSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid designation ID'),
  }),
});

export const listDesignationsQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(20),
    search: z.string().trim().max(150).optional(),
    level: z.coerce.number().int().min(1).max(20).optional(),
    sortBy: z.enum(['title', 'level', 'createdAt']).optional().default('level'),
    sortOrder: z.enum(['asc', 'desc']).optional().default('asc'),
  }),
});
