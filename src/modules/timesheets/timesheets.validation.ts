import { z } from 'zod';

export const createTimesheetSchema = z.object({
  body: z.object({
    employeeId: z.string().uuid().optional(),
    weekStartDate: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
    weekEndDate: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
    entries: z
      .array(
        z.object({
          projectId: z.string().uuid(),
          taskId: z.string().uuid().optional(),
          workDate: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
          hoursWorked: z.number().min(0.25).max(24),
          billableHours: z.number().min(0).max(24).optional().default(0),
          description: z.string().optional(),
        })
      )
      .optional(),
  }),
});

export const getTimesheetByIdSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const submitTimesheetSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const approveTimesheetSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    approved: z.boolean(),
    rejectionReason: z.string().optional(),
  }),
});

export const listTimesheetsSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(20),
    employeeId: z.string().uuid().optional(),
    status: z.enum(['DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED']).optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
  }),
});
