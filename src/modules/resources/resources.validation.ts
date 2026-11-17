import { z } from 'zod';

export const createResourceAllocationSchema = z.object({
  body: z.object({
    employeeId: z.string().uuid(),
    projectId: z.string().uuid(),
    allocationPercentage: z.number().min(1).max(100),
    allocationType: z.enum(['BILLABLE', 'NON_BILLABLE', 'BENCH']).optional().default('BILLABLE'),
    startDate: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
    endDate: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).optional(),
  }),
});

export const listAllocationsSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(20),
    employeeId: z.string().uuid().optional(),
    projectId: z.string().uuid().optional(),
    allocationType: z.enum(['BILLABLE', 'NON_BILLABLE', 'BENCH']).optional(),
    activeOnly: z.coerce.boolean().optional(),
  }),
});

export const capacityQuerySchema = z.object({
  query: z.object({
    departmentId: z.string().uuid().optional(),
    status: z.enum(['AVAILABLE', 'PARTIALLY_AVAILABLE', 'UNAVAILABLE']).optional(),
  }),
});

export const matchSkillsSchema = z.object({
  body: z.object({
    projectId: z.string().uuid().optional(),
    limit: z.number().int().min(1).max(50).optional().default(10),
    requiredSkills: z
      .array(
        z.object({
          skillName: z.string().min(1),
          minLevel: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT']).optional().default('INTERMEDIATE'),
          minYearsOfExperience: z.number().min(0).optional().default(0),
          weight: z.number().min(0.1).optional().default(1),
        })
      )
      .min(1),
  }),
});

export const deleteAllocationSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});
