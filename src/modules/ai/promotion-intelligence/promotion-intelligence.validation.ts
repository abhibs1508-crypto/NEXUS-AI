import { z } from 'zod';

export const promotionAssessSchema = z.object({
  employeeId: z.string().min(1, 'Employee ID is required'),
  targetDesignationId: z.string().optional(),
  overrideWeights: z.record(z.string(), z.number()).optional(),
});

export const careerPathSchema = z.object({
  employeeId: z.string().min(1, 'Employee ID is required'),
  targetPosition: z.string().optional(),
  targetDepartmentId: z.string().optional(),
  timelineMonths: z.coerce.number().int().min(1).max(60).default(12).optional(),
});

export const internalMobilitySchema = z.object({
  employeeId: z.string().min(1, 'Employee ID is required'),
  mobilityType: z.enum(['DEPARTMENT_TRANSFER', 'ROLE_CHANGE', 'CROSS_FUNCTIONAL', 'CAREER_GROWTH']).default('ROLE_CHANGE').optional(),
  targetDepartmentId: z.string().optional(),
  targetDesignationId: z.string().optional(),
});

export const successionSchema = z.object({
  targetDesignationId: z.string().min(1, 'Target designation ID is required'),
  departmentId: z.string().optional(),
  minReadinessScore: z.coerce.number().min(0).max(100).default(50).optional(),
});

export const leadershipReadinessSchema = z.object({
  employeeId: z.string().min(1, 'Employee ID is required'),
});

export const promotionFeedbackSchema = z.object({
  assessmentId: z.string().uuid('Assessment ID must be a valid UUID'),
  rating: z.coerce.number().int().min(1).max(5),
  comments: z.string().max(1000).optional(),
});

export const promotionAssessRequestSchema = z.object({
  body: promotionAssessSchema,
});

export const careerPathRequestSchema = z.object({
  body: careerPathSchema,
});

export const internalMobilityRequestSchema = z.object({
  body: internalMobilitySchema,
});

export const successionRequestSchema = z.object({
  body: successionSchema,
});

export const leadershipReadinessRequestSchema = z.object({
  body: leadershipReadinessSchema,
});

export const promotionFeedbackRequestSchema = z.object({
  body: promotionFeedbackSchema,
});
