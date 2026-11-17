import { z } from 'zod';
import { CareerMoveType } from '@prisma/client';

export const createInternalPostingSchema = z.object({
  body: z.object({
    jobPostingId: z.string().uuid(),
    minTenureMonths: z.number().int().nonnegative().default(6),
    minPerformanceRating: z.number().min(1).max(5).default(3.0),
    requiresManagerApproval: z.boolean().default(true),
  }),
});

export const submitInternalApplicationSchema = z.object({
  body: z.object({
    internalPostingId: z.string().uuid(),
    coverLetter: z.string().optional(),
  }),
});

export const managerApprovalSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    approved: z.boolean(),
    notes: z.string().max(500).optional(),
  }),
});

export const recordCareerMoveSchema = z.object({
  body: z.object({
    employeeId: z.string().uuid(),
    moveType: z.nativeEnum(CareerMoveType),
    fromDepartmentId: z.string().uuid().optional(),
    toDepartmentId: z.string().uuid(),
    fromDesignationId: z.string().uuid().optional(),
    toDesignationId: z.string().uuid(),
    effectiveDate: z.string().datetime().or(z.date()),
    notes: z.string().optional(),
  }),
});
