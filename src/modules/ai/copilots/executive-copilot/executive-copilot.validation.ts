import { z } from 'zod';

export const executiveChatSchema = z.object({
  query: z.string().min(1, 'Query must not be empty').max(4000),
  conversationId: z.string().uuid().optional(),
  maxTokens: z.coerce.number().int().min(100).max(4000).default(2000).optional(),
});

export const organizationHealthSchema = z.object({
  departmentId: z.string().optional(),
  includeObservations: z.boolean().default(true).optional(),
});

export const workforceRiskSchema = z.object({
  minRiskScore: z.coerce.number().min(0).max(100).default(0).optional(),
  departmentId: z.string().optional(),
});

export const talentGapSchema = z.object({
  departmentId: z.string().optional(),
  targetRole: z.string().optional(),
  horizonMonths: z.coerce.number().int().min(1).max(36).default(12).optional(),
});

export const successionExecutiveSchema = z.object({
  departmentId: z.string().optional(),
  criticalOnly: z.boolean().default(false).optional(),
});

export const promotionPipelineSchema = z.object({
  departmentId: z.string().optional(),
  readinessTier: z.string().optional(),
});

export const workforceStrategySchema = z.object({
  domain: z.enum([
    'TALENT_ACQUISITION',
    'RETENTION_MITIGATION',
    'LEADERSHIP_SUCCESSION',
    'UPSKILLING_REDEPLOYMENT',
    'ORGANIZATION_DESIGN',
  ]).default('ORGANIZATION_DESIGN').optional(),
  strategicObjective: z.string().max(500).optional(),
  horizon: z.enum(['SHORT_TERM', 'MEDIUM_TERM', 'LONG_TERM']).default('MEDIUM_TERM').optional(),
});

export const executiveFeedbackSchema = z.object({
  queryId: z.string().uuid('Query ID must be a valid UUID').optional(),
  rating: z.coerce.number().int().min(1).max(5),
  comments: z.string().max(1000).optional(),
});

export const executiveChatRequestSchema = z.object({
  body: executiveChatSchema,
});

export const organizationHealthRequestSchema = z.object({
  body: organizationHealthSchema,
});

export const workforceRiskRequestSchema = z.object({
  body: workforceRiskSchema,
});

export const talentGapRequestSchema = z.object({
  body: talentGapSchema,
});

export const successionExecutiveRequestSchema = z.object({
  body: successionExecutiveSchema,
});

export const promotionPipelineRequestSchema = z.object({
  body: promotionPipelineSchema,
});

export const workforceStrategyRequestSchema = z.object({
  body: workforceStrategySchema,
});

export const executiveFeedbackRequestSchema = z.object({
  body: executiveFeedbackSchema,
});
