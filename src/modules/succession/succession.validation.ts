import { z } from 'zod';
import { SuccessionReadiness } from '@prisma/client';

export const createSuccessionPlanSchema = z.object({
  body: z.object({
    designationId: z.string().uuid(),
    currentIncumbentId: z.string().uuid().optional(),
    criticality: z.enum(['CRITICAL', 'HIGH', 'MEDIUM']).default('HIGH'),
    riskOfVacancy: z.enum(['LOW', 'MEDIUM', 'HIGH']).default('MEDIUM'),
    impactOfVacancy: z.enum(['LOW', 'MEDIUM', 'HIGH']).default('HIGH'),
    emergencySuccessorId: z.string().uuid().optional(),
  }),
});

export const nominateSuccessorCandidateSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    employeeId: z.string().uuid(),
    readiness: z.nativeEnum(SuccessionReadiness).optional(),
    performanceRating: z.number().min(1).max(5).optional(),
    potentialRating: z.number().min(1).max(5).optional(),
    tenureMonths: z.number().int().nonnegative().optional(),
    skillMatchPercentage: z.number().min(0).max(100).optional(),
    leadershipScore: z.number().min(0).max(100).optional(),
    developmentPlan: z.string().optional(),
    nominationNotes: z.string().optional(),
  }),
});

export const getSuccessionPlanByIdSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const listSuccessionPlansSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    criticality: z.string().optional(),
  }),
});
