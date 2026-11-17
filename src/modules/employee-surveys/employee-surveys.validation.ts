import { z } from 'zod';

export const createSurveySchema = z.object({
  title: z.string().min(3).max(255),
  description: z.string().optional(),
  surveyType: z.enum(['ENGAGEMENT', 'SATISFACTION', 'EXIT', 'ONBOARDING', 'TRAINING_FEEDBACK', 'CUSTOM']).optional(),
  isAnonymous: z.boolean().optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  targetDepartmentId: z.string().uuid().optional(),
  targetLocation: z.string().optional(),
  questions: z.array(z.object({
    questionText: z.string().min(2),
    questionType: z.enum(['SINGLE_CHOICE', 'MULTIPLE_CHOICE', 'RATING_SCALE', 'NPS', 'TEXT_RESPONSE', 'MATRIX']),
    questionOrder: z.number().int().optional(),
    isRequired: z.boolean().optional(),
    optionsJson: z.array(z.string()).optional(),
    scaleMin: z.number().int().optional(),
    scaleMax: z.number().int().optional(),
  })).optional(),
});

export const submitSurveyResponseSchema = z.object({
  answers: z.array(z.object({
    questionId: z.string().uuid(),
    numericValue: z.number().optional(),
    textValue: z.string().optional(),
    selectedOptions: z.array(z.string()).optional(),
  })).min(1),
});
