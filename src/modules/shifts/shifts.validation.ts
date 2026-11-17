import { z } from 'zod';

const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

const workingDayEnum = z.enum([
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
  'SUNDAY',
]);

export const createShiftSchema = z.object({
  body: z.object({
    name: z
      .string()
      .trim()
      .min(2, 'Shift name must be at least 2 characters')
      .max(150, 'Shift name must not exceed 150 characters'),
    description: z.string().trim().max(500).optional(),
    startTime: z
      .string()
      .trim()
      .regex(timeRegex, 'startTime must be in HH:mm 24-hour format (e.g. 09:00)'),
    endTime: z
      .string()
      .trim()
      .regex(timeRegex, 'endTime must be in HH:mm 24-hour format (e.g. 18:00)'),
    graceMinutes: z.number().int().min(0).max(240).optional().default(15),
    workingDays: z
      .array(workingDayEnum)
      .min(1, 'At least one working day is required')
      .optional()
      .default(['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY']),
    isDefault: z.boolean().optional().default(false),
    isActive: z.boolean().optional().default(true),
  }),
});

export const updateShiftSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid shift ID'),
  }),
  body: z.object({
    name: z
      .string()
      .trim()
      .min(2, 'Shift name must be at least 2 characters')
      .max(150, 'Shift name must not exceed 150 characters')
      .optional(),
    description: z.string().trim().max(500).nullable().optional(),
    startTime: z
      .string()
      .trim()
      .regex(timeRegex, 'startTime must be in HH:mm 24-hour format')
      .optional(),
    endTime: z
      .string()
      .trim()
      .regex(timeRegex, 'endTime must be in HH:mm 24-hour format')
      .optional(),
    graceMinutes: z.number().int().min(0).max(240).optional(),
    workingDays: z.array(workingDayEnum).min(1).optional(),
    isDefault: z.boolean().optional(),
    isActive: z.boolean().optional(),
  }),
});

export const shiftIdParamSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid shift ID'),
  }),
});

export const listShiftsQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(20),
    search: z.string().trim().max(150).optional(),
    isActive: z
      .enum(['true', 'false'])
      .transform((val) => val === 'true')
      .optional(),
    isDefault: z
      .enum(['true', 'false'])
      .transform((val) => val === 'true')
      .optional(),
    sortBy: z.enum(['name', 'startTime', 'createdAt']).optional().default('name'),
    sortOrder: z.enum(['asc', 'desc']).optional().default('asc'),
  }),
});
