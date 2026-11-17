import { z } from 'zod';

const teamStatusEnum = z.enum(['ACTIVE', 'INACTIVE', 'ARCHIVED']);

export const createTeamSchema = z.object({
  body: z.object({
    departmentId: z.string().uuid('Valid department ID is required'),
    name: z
      .string()
      .trim()
      .min(2, 'Team name must be at least 2 characters')
      .max(150),
    description: z.string().trim().max(500).optional(),
    teamLeadId: z.string().uuid('Invalid team lead ID').nullable().optional(),
    status: teamStatusEnum.optional().default('ACTIVE'),
  }),
});

export const updateTeamSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid team ID'),
  }),
  body: z.object({
    departmentId: z.string().uuid('Invalid department ID').optional(),
    name: z.string().trim().min(2).max(150).optional(),
    description: z.string().trim().max(500).nullable().optional(),
    teamLeadId: z.string().uuid('Invalid team lead ID').nullable().optional(),
    status: teamStatusEnum.optional(),
  }),
});

export const teamIdParamSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid team ID'),
  }),
});

export const listTeamsQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(20),
    search: z.string().trim().max(150).optional(),
    departmentId: z.string().uuid('Invalid department ID').optional(),
    status: teamStatusEnum.optional(),
    sortBy: z.enum(['name', 'createdAt', 'updatedAt']).optional().default('name'),
    sortOrder: z.enum(['asc', 'desc']).optional().default('asc'),
  }),
});
