import { z } from 'zod';
import { RequisitionStatus, WorkplaceType } from '@prisma/client';

export const createRequisitionSchema = z.object({
  body: z.object({
    title: z.string().min(2).max(150),
    departmentId: z.string().uuid(),
    designationId: z.string().uuid().optional(),
    hiringManagerId: z.string().uuid(),
    headcount: z.number().int().min(1).default(1),
    employmentType: z.string().max(50).default('FULL_TIME'),
    workplaceType: z.nativeEnum(WorkplaceType).default(WorkplaceType.ON_SITE),
    minSalary: z.number().positive().optional(),
    maxSalary: z.number().positive().optional(),
    currency: z.string().max(10).default('USD'),
    targetStartDate: z.string().datetime().or(z.date()).optional(),
    jobDescription: z.string().optional(),
    skillsRequired: z.array(z.string()).optional(),
  }),
});

export const updateRequisitionSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    title: z.string().min(2).max(150).optional(),
    departmentId: z.string().uuid().optional(),
    designationId: z.string().uuid().optional(),
    hiringManagerId: z.string().uuid().optional(),
    headcount: z.number().int().min(1).optional(),
    employmentType: z.string().max(50).optional(),
    workplaceType: z.nativeEnum(WorkplaceType).optional(),
    minSalary: z.number().positive().optional(),
    maxSalary: z.number().positive().optional(),
    currency: z.string().max(10).optional(),
    status: z.nativeEnum(RequisitionStatus).optional(),
    rejectionReason: z.string().max(500).optional(),
    targetStartDate: z.string().datetime().or(z.date()).optional(),
    jobDescription: z.string().optional(),
    skillsRequired: z.array(z.string()).optional(),
  }),
});

export const approveRequisitionSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    approved: z.boolean(),
    rejectionReason: z.string().max(500).optional(),
  }),
});

export const getRequisitionByIdSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const listRequisitionsSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    status: z.nativeEnum(RequisitionStatus).optional(),
    departmentId: z.string().uuid().optional(),
    hiringManagerId: z.string().uuid().optional(),
    search: z.string().optional(),
  }),
});
