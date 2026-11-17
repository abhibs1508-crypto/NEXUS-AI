import { z } from 'zod';

export const createLearningPathSchema = z.object({
  body: z.object({
    title: z.string().min(3).max(200),
    code: z.string().min(2).max(32).optional(),
    slug: z.string().min(2).max(150).optional(),
    description: z.string().optional(),
    targetRole: z.string().max(100).optional(),
    departmentId: z.string().uuid().optional(),
    level: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT']).optional(),
    status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).optional(),
    estimatedHours: z.number().int().positive().optional(),
    steps: z
      .array(
        z.object({
          courseId: z.string().uuid(),
          stepOrder: z.number().int().positive(),
          isMandatory: z.boolean().optional(),
          prerequisites: z.array(z.string()).optional(),
        })
      )
      .optional(),
  }),
});

export const updateLearningPathSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    title: z.string().min(3).max(200).optional(),
    description: z.string().optional(),
    targetRole: z.string().max(100).optional(),
    departmentId: z.string().uuid().optional(),
    level: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT']).optional(),
    status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).optional(),
    estimatedHours: z.number().int().positive().optional(),
  }),
});

export const addLearningPathStepSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    courseId: z.string().uuid(),
    stepOrder: z.number().int().positive(),
    isMandatory: z.boolean().optional(),
    prerequisites: z.array(z.string()).optional(),
  }),
});

export const enrollLearningPathSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    employeeId: z.string().uuid().optional(),
  }),
});

export const getLearningPathByIdSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const listLearningPathsSchema = z.object({
  query: z.object({
    targetRole: z.string().optional(),
    departmentId: z.string().uuid().optional(),
    level: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT']).optional(),
    status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).optional(),
    search: z.string().optional(),
    page: z.string().transform((v) => parseInt(v, 10)).optional(),
    limit: z.string().transform((v) => parseInt(v, 10)).optional(),
  }),
});
