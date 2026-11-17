import { z } from 'zod';

export const createPromotionSchema = z.object({
  body: z.object({
    employeeId: z.string().uuid('Invalid employee ID format'),
    recommendedDesignationId: z.string().uuid('Invalid recommended designation ID format'),
    notes: z.string().max(500).optional(),
  }),
});

export const updatePromotionStatusSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid promotion recommendation ID format'),
  }),
  body: z.object({
    status: z.enum(['APPROVED', 'REJECTED']),
    reviewNotes: z.string().max(500).optional(),
  }),
});
