import { z } from 'zod';

export const createTalentPoolSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(150),
    description: z.string().max(500).optional(),
    tags: z.array(z.string()).optional(),
  }),
});

export const addCandidateToPoolSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    candidateId: z.string().uuid(),
    notes: z.string().max(500).optional(),
  }),
});

export const getTalentPoolByIdSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const removeCandidateFromPoolSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
    candidateId: z.string().uuid(),
  }),
});

export const listTalentPoolsSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    search: z.string().optional(),
  }),
});
