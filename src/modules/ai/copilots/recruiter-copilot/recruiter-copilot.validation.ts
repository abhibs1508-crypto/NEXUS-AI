import { z } from 'zod';

export const recruiterChatSchema = z.object({
  query: z.string().min(1, 'Query cannot be empty').max(2000, 'Query cannot exceed 2000 characters'),
  conversationId: z.string().uuid('Invalid conversation UUID').optional(),
  candidateId: z.string().min(1, 'Candidate ID cannot be empty').optional(),
  requisitionId: z.string().min(1, 'Requisition ID cannot be empty').optional(),
  targetCollection: z.string().optional(),
  maxTokens: z.coerce.number().int().min(50).max(4000).optional(),
});

export const resumeSummarySchema = z.object({
  candidateId: z.string().min(1, 'Candidate ID is required'),
  resumeText: z.string().max(20000, 'Resume text exceeds maximum character limit').optional(),
  detailLevel: z.enum(['SUMMARY', 'IN_DEPTH']).default('SUMMARY').optional(),
});

export const candidateMatchSchema = z.object({
  candidateId: z.string().min(1, 'Candidate ID is required'),
  requisitionId: z.string().min(1, 'Requisition ID is required'),
});

export const interviewQuestionsSchema = z.object({
  candidateId: z.string().min(1, 'Candidate ID is required'),
  requisitionId: z.string().optional(),
  roundType: z.enum(['TECHNICAL', 'BEHAVIORAL', 'MANAGERIAL', 'EXECUTIVE']).default('TECHNICAL').optional(),
  focusSkillGaps: z.boolean().default(true).optional(),
});

export const candidateComparisonSchema = z.object({
  candidateIds: z
    .array(z.string().min(1))
    .min(2, 'At least 2 candidates are required for comparison')
    .max(5, 'Maximum 5 candidates can be compared simultaneously'),
  requisitionId: z.string().optional(),
});

export const hiringRecommendationSchema = z.object({
  candidateId: z.string().min(1, 'Candidate ID is required'),
  requisitionId: z.string().min(1, 'Requisition ID is required'),
});

export const recruiterFeedbackSchema = z.object({
  messageId: z.string().uuid('Message ID must be a valid UUID'),
  rating: z.coerce.number().int().min(1).max(5),
  comments: z.string().max(1000).optional(),
});

export const recruiterChatRequestSchema = z.object({
  body: recruiterChatSchema,
});

export const resumeSummaryRequestSchema = z.object({
  body: resumeSummarySchema,
});

export const candidateMatchRequestSchema = z.object({
  body: candidateMatchSchema,
});

export const interviewQuestionsRequestSchema = z.object({
  body: interviewQuestionsSchema,
});

export const candidateComparisonRequestSchema = z.object({
  body: candidateComparisonSchema,
});

export const hiringRecommendationRequestSchema = z.object({
  body: hiringRecommendationSchema,
});

export const recruiterFeedbackRequestSchema = z.object({
  body: recruiterFeedbackSchema,
});
