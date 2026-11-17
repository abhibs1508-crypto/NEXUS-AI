import { z } from 'zod';
import { OfferStatus } from '@prisma/client';

export const createOfferSchema = z.object({
  body: z.object({
    applicationId: z.string().uuid(),
    baseSalary: z.number().positive(),
    variableBonus: z.number().nonnegative().optional(),
    signingBonus: z.number().nonnegative().optional(),
    stockOptions: z.number().nonnegative().optional(),
    currency: z.string().max(10).default('USD'),
    designationTitle: z.string().min(2).max(150),
    targetJoiningDate: z.string().datetime().or(z.date()),
    expiryDate: z.string().datetime().or(z.date()),
    offerLetterUrl: z.string().url().or(z.string().min(5)).optional(),
    departmentHeadId: z.string().uuid().optional(),
    financeDirectorId: z.string().uuid().optional(),
    hrDirectorId: z.string().uuid().optional(),
    vpTalentId: z.string().uuid().optional(),
  }),
});

export const approveOfferSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    status: z.enum(['APPROVED', 'REJECTED']),
    comments: z.string().max(500).optional(),
  }),
});

export const respondOfferSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    status: z.enum(['ACCEPTED', 'DECLINED']),
    comments: z.string().optional(),
  }),
});

export const getOfferByIdSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const listOffersSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    status: z.nativeEnum(OfferStatus).optional(),
    applicationId: z.string().uuid().optional(),
  }),
});
