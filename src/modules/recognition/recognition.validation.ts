import { z } from 'zod';

export const grantRecognitionSchema = z.object({
  receiverId: z.string().uuid(),
  categoryId: z.string().uuid().optional(),
  recognitionType: z.enum(['PEER_TO_PEER', 'MANAGER', 'LEADERSHIP', 'MILESTONE', 'VALUES_BASED']).optional(),
  title: z.string().min(2).max(200),
  message: z.string().min(5),
  points: z.number().int().min(0).optional(),
  badgeUrl: z.string().url().optional(),
  isPublic: z.boolean().optional(),
});

export const createNominationSchema = z.object({
  nomineeId: z.string().uuid(),
  categoryId: z.string().uuid(),
  reason: z.string().min(10),
});

export const reviewNominationSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED']),
  reviewNotes: z.string().optional(),
});

export const createCategorySchema = z.object({
  name: z.string().min(2).max(150),
  code: z.string().min(2).max(50),
  description: z.string().optional(),
  defaultPoints: z.number().int().min(0).optional(),
  badgeIcon: z.string().optional(),
});
