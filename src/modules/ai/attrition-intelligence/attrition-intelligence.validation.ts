import { z } from 'zod';

export const attritionAssessSchema = z.object({
  employeeId: z.string().min(1, 'Employee ID is required'),
  overrideWeights: z.record(z.string(), z.number()).optional(),
});

export const retentionPlanSchema = z.object({
  employeeId: z.string().min(1, 'Employee ID is required'),
  targetUrgency: z.enum(['IMMEDIATE', 'HIGH', 'MEDIUM', 'LOW']).default('HIGH').optional(),
  focusAreas: z.array(z.string()).optional(),
});

export const departmentRiskSchema = z.object({
  departmentId: z.string().optional(),
  minRiskScore: z.coerce.number().min(0).max(100).default(0).optional(),
});

export const retentionInterventionSchema = z.object({
  employeeId: z.string().min(1, 'Employee ID is required'),
  assessmentId: z.string().optional(),
  interventionType: z.enum([
    'COMPENSATION_REVIEW',
    'LEADERSHIP_COACHING',
    'CAREER_DEVELOPMENT_PLAN',
    'MENTORING_PROGRAM',
    'ROLE_CHANGE',
    'INTERNAL_TRANSFER',
    'LEARNING_OPPORTUNITY',
    'MANAGER_1_ON_1',
  ]),
  ownerId: z.string().optional(),
  details: z.string().min(1, 'Intervention details are required').max(2000),
  dueDate: z.string().optional(),
});

export const attritionFeedbackSchema = z.object({
  assessmentId: z.string().uuid('Assessment ID must be a valid UUID'),
  rating: z.coerce.number().int().min(1).max(5),
  comments: z.string().max(1000).optional(),
});

export const attritionAssessRequestSchema = z.object({
  body: attritionAssessSchema,
});

export const retentionPlanRequestSchema = z.object({
  body: retentionPlanSchema,
});

export const departmentRiskRequestSchema = z.object({
  body: departmentRiskSchema,
});

export const retentionInterventionRequestSchema = z.object({
  body: retentionInterventionSchema,
});

export const attritionFeedbackRequestSchema = z.object({
  body: attritionFeedbackSchema,
});
