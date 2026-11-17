import { z } from 'zod';
import { ReferralBonusStatus } from '@prisma/client';

export const createReferralSchema = z.object({
  body: z.object({
    jobPostingId: z.string().uuid(),
    candidateName: z.string().min(2).max(150),
    candidateEmail: z.string().email().max(255),
    candidatePhone: z.string().max(50).optional(),
    relationship: z.string().max(100).optional(),
    resumeUrl: z.string().url().or(z.string().min(5)).optional(),
    notes: z.string().optional(),
  }),
});

export const updateReferralBonusSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    bonusAmount: z.number().nonnegative().optional(),
    bonusStatus: z.nativeEnum(ReferralBonusStatus),
  }),
});

export const getReferralByIdSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const listReferralsSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    jobPostingId: z.string().uuid().optional(),
    referrerId: z.string().uuid().optional(),
    bonusStatus: z.nativeEnum(ReferralBonusStatus).optional(),
  }),
});
