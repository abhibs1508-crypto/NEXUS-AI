import { z } from 'zod';

export const generateForecastSchema = z.object({
  body: z.object({
    horizon: z.enum(['30_DAYS', '60_DAYS', '90_DAYS', '180_DAYS']).optional().default('90_DAYS'),
  }).optional().default({}),
});

export const forecastQuerySchema = z.object({
  query: z.object({
    horizon: z.enum(['30_DAYS', '60_DAYS', '90_DAYS', '180_DAYS']).optional().default('90_DAYS'),
  }),
});
