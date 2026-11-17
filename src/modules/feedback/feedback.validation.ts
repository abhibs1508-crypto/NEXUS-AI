import { z } from 'zod';

export const createFeedbackRequestSchema = z.object({
  body: z.object({
    reviewId: z.string().uuid('Invalid review ID format'),
    employeeId: z.string().uuid('Invalid employee ID format'),
    reviewerId: z.string().uuid('Invalid reviewer ID format'),
    feedbackType: z.enum(['PEER', 'UPWARD', 'CROSS_FUNCTIONAL']),
    anonymous: z.boolean().optional().default(false),
  }),
});

export const submitFeedbackResponseSchema = z.object({
  body: z.object({
    feedbackRequestId: z.string().uuid('Invalid feedback request ID format'),
    comments: z.string().min(5, 'Comments must be at least 5 characters'),
    rating: z.number().min(1.0, 'Rating minimum is 1.0').max(5.0, 'Rating maximum is 5.0'),
  }),
});

export const getEmployeeFeedbackSchema = z.object({
  params: z.object({
    employeeId: z.string().uuid('Invalid employee ID format'),
  }),
});
