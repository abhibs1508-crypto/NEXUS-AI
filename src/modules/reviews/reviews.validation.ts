import { z } from 'zod';

export const createReviewCycleSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters').max(150),
    reviewType: z.enum(['MONTHLY', 'QUARTERLY', 'HALF_YEARLY', 'ANNUAL']),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'startDate must be YYYY-MM-DD'),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'endDate must be YYYY-MM-DD'),
  }),
});

export const startReviewCycleSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid cycle ID format'),
  }),
});

export const submitSelfAssessmentSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid review ID format'),
  }),
  body: z.object({
    achievements: z.string().min(5, 'Achievements must be at least 5 characters'),
    challenges: z.string().min(5, 'Challenges must be at least 5 characters'),
    learning: z.string().min(5, 'Learning must be at least 5 characters'),
    improvements: z.string().min(5, 'Improvements must be at least 5 characters'),
    futureGoals: z.string().min(5, 'Future goals must be at least 5 characters'),
  }),
});

export const submitManagerReviewSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid review ID format'),
  }),
  body: z.object({
    rating: z.number().min(1.0, 'Rating minimum is 1.0').max(5.0, 'Rating maximum is 5.0'),
    strengths: z.string().min(5, 'Strengths must be at least 5 characters'),
    weaknesses: z.string().min(5, 'Weaknesses must be at least 5 characters'),
    recommendations: z.string().min(5, 'Recommendations must be at least 5 characters'),
    promotionRecommended: z.boolean().optional().default(false),
  }),
});

export const getPerformanceReviewSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid review ID format'),
  }),
});
