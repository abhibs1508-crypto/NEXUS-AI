import { z } from 'zod';

const departmentStatusEnum = z.enum(['ACTIVE', 'INACTIVE', 'ARCHIVED']);

export const createDepartmentSchema = z.object({
  body: z.object({
    name: z
      .string()
      .trim()
      .min(2, 'Department name must be at least 2 characters')
      .max(150),
    description: z.string().trim().max(500).optional(),
    parentDepartmentId: z.string().uuid('Invalid parent department ID').nullable().optional(),
    status: departmentStatusEnum.optional().default('ACTIVE'),
  }),
});

export const updateDepartmentSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid department ID'),
  }),
  body: z.object({
    name: z.string().trim().min(2).max(150).optional(),
    description: z.string().trim().max(500).nullable().optional(),
    parentDepartmentId: z.string().uuid('Invalid parent department ID').nullable().optional(),
    status: departmentStatusEnum.optional(),
  }),
});

export const departmentIdParamSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid department ID'),
  }),
});

export const listDepartmentsQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(20),
    search: z.string().trim().max(150).optional(),
    status: departmentStatusEnum.optional(),
    parentDepartmentId: z.string().uuid('Invalid parent department ID').optional(),
    sortBy: z.enum(['name', 'createdAt', 'updatedAt']).optional().default('name'),
    sortOrder: z.enum(['asc', 'desc']).optional().default('asc'),
  }),
});
