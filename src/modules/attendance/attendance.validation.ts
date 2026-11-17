import { z } from 'zod';

const attendanceStatusEnum = z.enum([
  'PRESENT',
  'LATE',
  'HALF_DAY',
  'ABSENT',
  'ON_LEAVE',
  'HOLIDAY',
  'WEEK_OFF',
]);

export const checkInSchema = z.object({
  body: z.object({
    employeeId: z.string().uuid('Invalid employee ID').optional(),
    notes: z.string().trim().max(500).optional(),
    checkInAt: z
      .string()
      .or(z.date())
      .refine(
        (val) => !Number.isNaN(new Date(val).getTime()),
        'Valid checkInAt timestamp is required'
      )
      .optional(),
  }),
});

export const checkOutSchema = z.object({
  body: z.object({
    employeeId: z.string().uuid('Invalid employee ID').optional(),
    notes: z.string().trim().max(500).optional(),
    checkOutAt: z
      .string()
      .or(z.date())
      .refine(
        (val) => !Number.isNaN(new Date(val).getTime()),
        'Valid checkOutAt timestamp is required'
      )
      .optional(),
  }),
});

export const regularizeAttendanceSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid attendance log ID'),
  }),
  body: z.object({
    checkInAt: z
      .string()
      .or(z.date())
      .refine(
        (val) => !Number.isNaN(new Date(val).getTime()),
        'Valid checkInAt timestamp is required'
      ),
    checkOutAt: z
      .string()
      .or(z.date())
      .refine(
        (val) => !Number.isNaN(new Date(val).getTime()),
        'Valid checkOutAt timestamp is required'
      ),
    status: attendanceStatusEnum.optional(),
    notes: z
      .string()
      .trim()
      .min(2, 'Regularization reason/notes are required')
      .max(500),
  }),
});

export const listAttendanceQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(20),
    employeeId: z.string().uuid('Invalid employee ID').optional(),
    shiftId: z.string().uuid('Invalid shift ID').optional(),
    status: attendanceStatusEnum.optional(),
    startDate: z.string().trim().optional(),
    endDate: z.string().trim().optional(),
    sortBy: z
      .enum(['attendanceDate', 'workMinutes', 'createdAt'])
      .optional()
      .default('attendanceDate'),
    sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
  }),
});

export const attendanceTimelineQuerySchema = z.object({
  params: z.object({
    employeeId: z.string().uuid('Invalid employee ID'),
  }),
  query: z.object({
    startDate: z.string().trim().optional(),
    endDate: z.string().trim().optional(),
  }),
});
