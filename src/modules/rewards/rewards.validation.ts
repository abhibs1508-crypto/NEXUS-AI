import { z } from 'zod';

export const createRewardCatalogItemSchema = z.object({
  title: z.string().min(2).max(200),
  description: z.string().optional(),
  rewardType: z.enum(['POINTS', 'MERCHANDISE', 'GIFT_CARD', 'TRAINING_CREDIT', 'EXPERIENCE']).optional(),
  pointsCost: z.number().int().positive(),
  stockQuantity: z.number().int().min(0).optional(),
  imageUrl: z.string().url().optional(),
  isActive: z.boolean().optional(),
  expiryDate: z.string().datetime().optional(),
});

export const updateRewardCatalogItemSchema = z.object({
  title: z.string().min(2).max(200).optional(),
  description: z.string().optional(),
  pointsCost: z.number().int().positive().optional(),
  stockQuantity: z.number().int().min(0).optional(),
  imageUrl: z.string().url().optional(),
  isActive: z.boolean().optional(),
  expiryDate: z.string().datetime().optional(),
});

export const redeemRewardSchema = z.object({
  catalogItemId: z.string().uuid(),
  shippingAddress: z.string().optional(),
  notes: z.string().optional(),
});

export const updateRedemptionStatusSchema = z.object({
  status: z.enum(['PENDING', 'APPROVED', 'FULFILLED', 'REJECTED', 'CANCELLED']),
  voucherCode: z.string().optional(),
  notes: z.string().optional(),
});
