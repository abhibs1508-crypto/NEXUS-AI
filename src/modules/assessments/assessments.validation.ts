import { z } from 'zod';
import { AssessmentType, QuestionType } from '@prisma/client';

export const createAssessmentTemplateSchema = z.object({
  body: z.object({
    title: z.string().min(2).max(150),
    type: z.nativeEnum(AssessmentType),
    durationMinutes: z.number().int().positive().default(60),
    passingScore: z.number().min(0).max(100).default(70),
    description: z.string().optional(),
    instructions: z.string().optional(),
  }),
});

export const addAssessmentQuestionSchema = z.object({
  params: z.object({
    templateId: z.string().uuid(),
  }),
  body: z.object({
    questionType: z.nativeEnum(QuestionType),
    questionText: z.string().min(5),
    options: z.array(z.object({ id: z.string(), text: z.string() })).optional(),
    correctAnswer: z.string().optional(),
    points: z.number().positive().default(10),
    difficulty: z.string().default('MEDIUM'),
    orderIndex: z.number().int().default(0),
  }),
});

export const inviteAssessmentSchema = z.object({
  body: z.object({
    applicationId: z.string().uuid(),
    templateId: z.string().uuid(),
    expiresInDays: z.number().int().positive().default(7),
  }),
});

export const submitAssessmentAttemptSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    answers: z.record(z.union([z.string(), z.array(z.string())])),
    codeSubmissions: z.record(z.any()).optional(),
    timeSpentSeconds: z.number().int().nonnegative().default(0),
  }),
});

export const getAssessmentByIdSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const listAssessmentsSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    applicationId: z.string().uuid().optional(),
    type: z.nativeEnum(AssessmentType).optional(),
  }),
});
