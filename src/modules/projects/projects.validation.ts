import { z } from 'zod';

export const createProjectSchema = z.object({
  body: z.object({
    clientId: z.string().uuid().optional(),
    name: z.string().min(2).max(150),
    code: z.string().min(2).max(50),
    description: z.string().optional(),
    budget: z.number().min(0).optional().default(0),
    startDate: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
    endDate: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
    projectManagerId: z.string().uuid().optional(),
    status: z.enum(['PLANNED', 'ACTIVE', 'ON_HOLD', 'COMPLETED', 'CANCELLED']).optional().default('PLANNED'),
  }),
});

export const updateProjectSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    clientId: z.string().uuid().nullable().optional(),
    name: z.string().min(2).max(150).optional(),
    code: z.string().min(2).max(50).optional(),
    description: z.string().optional(),
    budget: z.number().min(0).optional(),
    startDate: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).optional(),
    endDate: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).optional(),
    actualEndDate: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).nullable().optional(),
    projectManagerId: z.string().uuid().nullable().optional(),
    status: z.enum(['PLANNED', 'ACTIVE', 'ON_HOLD', 'COMPLETED', 'CANCELLED']).optional(),
    health: z.enum(['GREEN', 'AMBER', 'RED']).optional(),
    completionPercentage: z.number().min(0).max(100).optional(),
  }),
});

export const getProjectByIdSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const listProjectsSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(20),
    search: z.string().optional(),
    status: z.enum(['PLANNED', 'ACTIVE', 'ON_HOLD', 'COMPLETED', 'CANCELLED']).optional(),
    health: z.enum(['GREEN', 'AMBER', 'RED']).optional(),
    clientId: z.string().uuid().optional(),
    projectManagerId: z.string().uuid().optional(),
  }),
});

export const addProjectMemberSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    employeeId: z.string().uuid(),
    role: z.string().min(2).max(100),
    allocationPercentage: z.number().min(1).max(100).optional().default(100),
    startDate: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
    endDate: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).optional(),
  }),
});

export const addProjectMilestoneSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    title: z.string().min(2).max(150),
    description: z.string().optional(),
    targetDate: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
    status: z.string().optional().default('PENDING'),
    weight: z.number().min(0.1).optional().default(1.0),
  }),
});
