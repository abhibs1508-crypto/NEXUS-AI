import { z } from 'zod';

const holidayTypeEnum = z.enum([
  'NATIONAL',
  'STATE',
  'REGIONAL',
  'COMPANY',
  'OPTIONAL',
]);

export const createHolidaySchema = z.object({
  body: z.object({
    name: z
      .string()
      .trim()
      .min(2, 'Holiday name must be at least 2 characters')
      .max(150, 'Holiday name must not exceed 150 characters'),
    date: z
      .string()
      .or(z.date())
      .refine(
        (val) => !Number.isNaN(new Date(val).getTime()),
        'Valid holiday date is required'
      ),
    holidayType: holidayTypeEnum.optional().default('NATIONAL'),
    isOptional: z.boolean().optional().default(false),
    description: z.string().trim().max(500).optional(),
  }),
});

export const updateHolidaySchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid holiday ID'),
  }),
  body: z.object({
    name: z
      .string()
      .trim()
      .min(2, 'Holiday name must be at least 2 characters')
      .max(150, 'Holiday name must not exceed 150 characters')
      .optional(),
    date: z
      .string()
      .or(z.date())
      .refine(
        (val) => !Number.isNaN(new Date(val).getTime()),
        'Valid holiday date is required'
      )
      .optional(),
    holidayType: holidayTypeEnum.optional(),
    isOptional: z.boolean().optional(),
    description: z.string().trim().max(500).nullable().optional(),
  }),
});

export const holidayIdParamSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid holiday ID'),
  }),
});

export const listHolidaysQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(20),
    year: z.coerce.number().int().min(2000).max(2100).optional(),
    holidayType: holidayTypeEnum.optional(),
    isOptional: z
      .enum(['true', 'false'])
      .transform((val) => val === 'true')
      .optional(),
    search: z.string().trim().max(150).optional(),
    sortBy: z.enum(['date', 'name', 'createdAt']).optional().default('date'),
    sortOrder: z.enum(['asc', 'desc']).optional().default('asc'),
  }),
});

export const holidayCalendarQuerySchema = z.object({
  query: z.object({
    year: z.coerce
      .number()
      .int()
      .min(2000)
      .max(2100)
      .optional()
      .default(new Date().getUTCFullYear()),
  }),
});
