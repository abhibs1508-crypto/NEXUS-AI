import { z } from 'zod';

export const hiringForecastQuerySchema = z.object({
  query: z.object({
    horizonDays: z.coerce.number().pipe(z.union([z.literal(30), z.literal(60), z.literal(90), z.literal(180)])).default(90),
  }),
});
