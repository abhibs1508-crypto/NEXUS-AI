import { z } from 'zod';

export const createPulseCampaignSchema = z.object({
  title: z.string().min(3).max(200),
  cadence: z.enum(['WEEKLY', 'MONTHLY', 'QUARTERLY']),
  questionText: z.string().min(5),
  isActive: z.boolean().optional(),
});

export const submitPulseResponseSchema = z.object({
  score: z.number().int().min(1).max(5),
  comment: z.string().optional(),
});
