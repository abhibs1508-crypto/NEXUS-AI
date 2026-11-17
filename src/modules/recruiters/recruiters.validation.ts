import { z } from 'zod';

export const createRecruiterSchema = z.object({
  body: z.object({
    employeeId: z.string().uuid(),
    title: z.string().max(100).default('Talent Acquisition Specialist'),
    assignedRequisitions: z.number().int().nonnegative().default(0),
  }),
});

export const recordRecruiterMetricsSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    period: z.string().min(2).max(20),
    positionsManaged: z.number().int().nonnegative(),
    candidatesReviewed: z.number().int().nonnegative(),
    interviewsScheduled: z.number().int().nonnegative(),
    offersReleased: z.number().int().nonnegative(),
    hiresCompleted: z.number().int().nonnegative(),
    timeToHireDays: z.number().nonnegative(),
    offerAcceptanceRate: z.number().min(0).max(100),
  }),
});

export const getRecruiterByIdSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const listRecruitersSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    isActive: z.coerce.boolean().optional(),
  }),
});
