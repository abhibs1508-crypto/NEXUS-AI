import { z } from 'zod';

const leaveStatusEnum = z.enum(['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED']);

export const createLeaveTypeSchema = z.object({
  body: z.object({
    name: z
      .string()
      .trim()
      .min(2, 'Leave type name must be at least 2 characters')
      .max(150),
    code: z
      .string()
      .trim()
      .min(1, 'Leave code is required')
      .max(50)
      .transform((val) => val.toUpperCase()),
    description: z.string().trim().max(500).optional(),
    annualQuota: z.number().min(0).max(365).optional().default(12),
    isPaid: z.boolean().optional().default(true),
    carryForwardAllowed: z.boolean().optional().default(false),
    isActive: z.boolean().optional().default(true),
  }),
});

export const updateLeaveTypeSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid leave type ID'),
  }),
  body: z.object({
    name: z.string().trim().min(2).max(150).optional(),
    code: z
      .string()
      .trim()
      .min(1)
      .max(50)
      .transform((val) => val.toUpperCase())
      .optional(),
    description: z.string().trim().max(500).nullable().optional(),
    annualQuota: z.number().min(0).max(365).optional(),
    isPaid: z.boolean().optional(),
    carryForwardAllowed: z.boolean().optional(),
    isActive: z.boolean().optional(),
  }),
});

export const leaveTypeIdParamSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid leave type ID'),
  }),
});

export const allocateLeaveBalanceSchema = z.object({
  body: z.object({
    employeeId: z.string().uuid('Valid employee ID is required'),
    leaveTypeId: z.string().uuid('Valid leave type ID is required'),
    year: z
      .number()
      .int()
      .min(2000)
      .max(2100)
      .optional()
      .default(new Date().getUTCFullYear()),
    allocatedDays: z.number().min(0).max(365),
  }),
});

export const leaveBalanceEmployeeParamSchema = z.object({
  params: z.object({
    employeeId: z.string().uuid('Invalid employee ID'),
  }),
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

export const createLeaveRequestSchema = z.object({
  body: z.object({
    employeeId: z.string().uuid('Invalid employee ID').optional(),
    leaveTypeId: z.string().uuid('Valid leave type ID is required'),
    startDate: z
      .string()
      .or(z.date())
      .refine(
        (val) => !Number.isNaN(new Date(val).getTime()),
        'Valid startDate is required'
      ),
    endDate: z
      .string()
      .or(z.date())
      .refine(
        (val) => !Number.isNaN(new Date(val).getTime()),
        'Valid endDate is required'
      ),
    totalDays: z.number().positive('totalDays must be positive').max(365).optional(),
    reason: z
      .string()
      .trim()
      .min(2, 'Reason for leave is required')
      .max(500),
  }),
});

export const reviewLeaveRequestSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid leave request ID'),
  }),
  body: z.object({
    reviewComment: z.string().trim().max(500).optional(),
  }),
});

export const leaveRequestIdParamSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid leave request ID'),
  }),
});

export const listLeaveRequestsQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(20),
    employeeId: z.string().uuid('Invalid employee ID').optional(),
    managerId: z.string().uuid('Invalid manager ID').optional(),
    leaveTypeId: z.string().uuid('Invalid leave type ID').optional(),
    status: leaveStatusEnum.optional(),
    startDate: z.string().trim().optional(),
    endDate: z.string().trim().optional(),
    sortBy: z.enum(['startDate', 'createdAt']).optional().default('createdAt'),
    sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
  }),
});

export const leaveCalendarQuerySchema = z.object({
  query: z.object({
    startDate: z.string().trim().optional(),
    endDate: z.string().trim().optional(),
  }),
});
