import { z } from 'zod';
import { JobPostingStatus, WorkplaceType } from '@prisma/client';

export const createJobPostingSchema = z.object({
  body: z.object({
    requisitionId: z.string().uuid(),
    title: z.string().min(2).max(150),
    description: z.string().min(10),
    requirements: z.string().optional(),
    benefits: z.string().optional(),
    location: z.string().max(150).optional(),
    workplaceType: z.nativeEnum(WorkplaceType).default(WorkplaceType.ON_SITE),
    employmentType: z.string().max(50).default('FULL_TIME'),
    isInternalOnly: z.boolean().default(false),
    expiresAt: z.string().datetime().or(z.date()).optional(),
  }),
});

export const updateJobPostingSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    title: z.string().min(2).max(150).optional(),
    description: z.string().min(10).optional(),
    requirements: z.string().optional(),
    benefits: z.string().optional(),
    location: z.string().max(150).optional(),
    workplaceType: z.nativeEnum(WorkplaceType).optional(),
    employmentType: z.string().max(50).optional(),
    status: z.nativeEnum(JobPostingStatus).optional(),
    isPublished: z.boolean().optional(),
    isInternalOnly: z.boolean().optional(),
    expiresAt: z.string().datetime().or(z.date()).optional(),
  }),
});

export const publishJobPostingSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    publish: z.boolean(),
  }),
});

export const getJobPostingByIdSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const listJobPostingsSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    status: z.nativeEnum(JobPostingStatus).optional(),
    isPublished: z.coerce.boolean().optional(),
    isInternalOnly: z.coerce.boolean().optional(),
    search: z.string().optional(),
  }),
});
