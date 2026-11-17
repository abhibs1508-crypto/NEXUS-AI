import { z } from 'zod';

export const updateSettingsSchema = z.object({
  body: z.object({
    timezone: z.string().trim().min(1).max(64).optional(),
    dateFormat: z.string().trim().min(2).max(32).optional(),
    currency: z.string().trim().toUpperCase().min(3).max(10).optional(),
    language: z.string().trim().min(2).max(16).optional(),
    theme: z.enum(['light', 'dark', 'system']).optional(),
  }),
});
