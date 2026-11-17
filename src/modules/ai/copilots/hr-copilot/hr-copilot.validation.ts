import { z } from 'zod';

export const copilotChatSchema = z.object({
  query: z.string().min(1, 'Query cannot be empty').max(2000, 'Query cannot exceed 2000 characters'),
  conversationId: z.string().uuid('Invalid conversation UUID').optional(),
  targetCollection: z.string().optional(),
  maxTokens: z.coerce.number().int().min(50).max(4000).optional(),
});

export const employeeSummarySchema = z.object({
  employeeId: z.string().min(1, 'Employee ID is required'),
  includePrivateNotes: z.boolean().default(false),
});

export const developmentPlanSchema = z.object({
  employeeId: z.string().optional(),
  roleTitle: z.string().optional(),
  targetRole: z.string().optional(),
  timeframes: z.array(z.string()).optional(),
});

export const trainingRecommendationsSchema = z.object({
  employeeId: z.string().optional(),
  departmentId: z.string().optional(),
  targetSkill: z.string().optional(),
});

export const copilotFeedbackSchema = z.object({
  messageId: z.string().uuid('Message ID must be a valid UUID'),
  rating: z.coerce.number().int().min(1).max(5),
  comments: z.string().max(1000).optional(),
});

export const chatRequestSchema = z.object({
  body: copilotChatSchema,
});

export const employeeSummaryRequestSchema = z.object({
  body: employeeSummarySchema,
});

export const developmentPlanRequestSchema = z.object({
  body: developmentPlanSchema,
});

export const trainingRecRequestSchema = z.object({
  body: trainingRecommendationsSchema,
});

export const feedbackRequestSchema = z.object({
  body: copilotFeedbackSchema,
});
