import { z } from 'zod';

export const createEnrollmentSchema = z.object({
  body: z.object({
    courseId: z.string().uuid(),
    employeeId: z.string().uuid().optional(),
    enrollmentType: z
      .enum(['SELF', 'ASSIGNED', 'MANDATORY_COMPLIANCE', 'LEARNING_PATH'])
      .optional(),
    dueDate: z.string().datetime().optional(),
  }),
});

export const updateContentProgressSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    contentId: z.string().uuid(),
    status: z.enum(['NOT_STARTED', 'IN_PROGRESS', 'COMPLETED']),
    timeSpentMinutes: z.number().int().min(0).optional(),
  }),
});

export const submitAssessmentAttemptSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
    assessmentId: z.string().uuid(),
  }),
  body: z.object({
    answers: z.array(
      z.object({
        questionId: z.string().uuid(),
        candidateAnswer: z.string().min(1),
      })
    ),
  }),
});

export const getEnrollmentByIdSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const listEnrollmentsSchema = z.object({
  query: z.object({
    courseId: z.string().uuid().optional(),
    employeeId: z.string().uuid().optional(),
    status: z.enum(['ENROLLED', 'IN_PROGRESS', 'COMPLETED', 'DROPPED', 'EXPIRED']).optional(),
    page: z.string().transform((v) => parseInt(v, 10)).optional(),
    limit: z.string().transform((v) => parseInt(v, 10)).optional(),
  }),
});
