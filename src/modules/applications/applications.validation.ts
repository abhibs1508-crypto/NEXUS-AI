import { z } from 'zod';
import { ApplicationStageType } from '@prisma/client';

export const createApplicationSchema = z.object({
  body: z.object({
    candidateId: z.string().uuid(),
    requisitionId: z.string().uuid(),
    jobPostingId: z.string().uuid().optional(),
    rating: z.number().min(1).max(5).optional(),
  }),
});

export const advanceApplicationStageSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    stageType: z.nativeEnum(ApplicationStageType),
    stageName: z.string().max(100).optional(),
    notes: z.string().optional(),
  }),
});

export const rejectApplicationSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    rejectionReason: z.string().min(2).max(500),
    notes: z.string().optional(),
  }),
});

export const getApplicationByIdSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const listApplicationsSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    requisitionId: z.string().uuid().optional(),
    candidateId: z.string().uuid().optional(),
    stage: z.nativeEnum(ApplicationStageType).optional(),
    status: z.string().optional(),
  }),
});
