import { z } from 'zod';

export const createCourseCategorySchema = z.object({
  body: z.object({
    name: z.string().min(2).max(120),
    slug: z.string().min(2).max(150).optional(),
    description: z.string().optional(),
    parentCategoryId: z.string().uuid().optional(),
    icon: z.string().max(100).optional(),
    displayOrder: z.number().int().min(0).optional(),
  }),
});

export const createCourseSchema = z.object({
  body: z.object({
    title: z.string().min(3).max(200),
    code: z.string().min(2).max(32).optional(),
    categoryId: z.string().uuid().optional(),
    description: z.string().optional(),
    level: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT']).optional(),
    format: z.enum(['SELF_PACED', 'INSTRUCTOR_LED', 'HYBRID']).optional(),
    status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).optional(),
    durationMinutes: z.number().int().positive().optional(),
    passingScore: z.number().min(0).max(100).optional(),
    isMandatory: z.boolean().optional(),
    complianceType: z
      .enum([
        'NONE',
        'MANDATORY',
        'SECURITY_AWARENESS',
        'DATA_PRIVACY',
        'POSH',
        'CODE_OF_CONDUCT',
        'POLICY_TRAINING',
      ])
      .optional(),
    validityDays: z.number().int().positive().optional(),
    thumbnailUrl: z.string().url().optional(),
  }),
});

export const updateCourseSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    title: z.string().min(3).max(200).optional(),
    categoryId: z.string().uuid().optional(),
    description: z.string().optional(),
    level: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT']).optional(),
    format: z.enum(['SELF_PACED', 'INSTRUCTOR_LED', 'HYBRID']).optional(),
    status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).optional(),
    durationMinutes: z.number().int().positive().optional(),
    passingScore: z.number().min(0).max(100).optional(),
    isMandatory: z.boolean().optional(),
    complianceType: z
      .enum([
        'NONE',
        'MANDATORY',
        'SECURITY_AWARENESS',
        'DATA_PRIVACY',
        'POSH',
        'CODE_OF_CONDUCT',
        'POLICY_TRAINING',
      ])
      .optional(),
    validityDays: z.number().int().positive().optional(),
    thumbnailUrl: z.string().url().optional(),
  }),
});

export const getCourseByIdSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const listCoursesSchema = z.object({
  query: z.object({
    categoryId: z.string().uuid().optional(),
    level: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT']).optional(),
    format: z.enum(['SELF_PACED', 'INSTRUCTOR_LED', 'HYBRID']).optional(),
    status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).optional(),
    isMandatory: z.string().transform((v) => v === 'true').optional(),
    complianceType: z.string().optional(),
    search: z.string().optional(),
    page: z.string().transform((v) => parseInt(v, 10)).optional(),
    limit: z.string().transform((v) => parseInt(v, 10)).optional(),
  }),
});

export const createCourseModuleSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    title: z.string().min(2).max(150),
    description: z.string().optional(),
    orderIndex: z.number().int().min(0).optional(),
    durationMinutes: z.number().int().positive().optional(),
  }),
});

export const createCourseContentSchema = z.object({
  params: z.object({
    moduleId: z.string().uuid(),
  }),
  body: z.object({
    title: z.string().min(2).max(150),
    contentType: z.enum(['VIDEO', 'DOCUMENT', 'ASSIGNMENT', 'QUIZ', 'URL']),
    contentUrl: z.string().url().optional(),
    textBody: z.string().optional(),
    durationMinutes: z.number().int().positive().optional(),
    orderIndex: z.number().int().min(0).optional(),
    isMandatory: z.boolean().optional(),
    metadata: z.record(z.unknown()).optional(),
  }),
});

export const createCourseAssessmentSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    title: z.string().min(3).max(150),
    description: z.string().optional(),
    passingScore: z.number().min(0).max(100).optional(),
    durationMinutes: z.number().int().positive().optional(),
    maxAttempts: z.number().int().positive().optional(),
    isRequired: z.boolean().optional(),
    questions: z
      .array(
        z.object({
          questionText: z.string().min(5),
          points: z.number().positive().optional(),
          options: z.array(z.string()).optional(),
          correctAnswer: z.string().min(1),
          explanation: z.string().optional(),
          orderIndex: z.number().int().min(0).optional(),
        })
      )
      .optional(),
  }),
});
