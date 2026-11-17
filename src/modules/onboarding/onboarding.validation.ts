import { z } from 'zod';
import { OnboardingStatus, OnboardingTaskCategory, OnboardingTaskRole, OnboardingTaskStatus } from '@prisma/client';

export const convertCandidateSchema = z.object({
  body: z.object({
    candidateId: z.string().uuid(),
    applicationId: z.string().uuid(),
    departmentId: z.string().uuid(),
    designationId: z.string().uuid().optional(),
    managerId: z.string().uuid().optional(),
    joiningDate: z.string().datetime().or(z.date()),
    employmentType: z.string().default('FULL_TIME'),
    baseSalary: z.number().positive(),
    totalCompensation: z.number().positive().optional(),
    buddyId: z.string().uuid().optional(),
    itAdminId: z.string().uuid().optional(),
  }),
});

export const addOnboardingTaskSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    title: z.string().min(2).max(150),
    description: z.string().optional(),
    category: z.nativeEnum(OnboardingTaskCategory).default(OnboardingTaskCategory.DOCUMENTATION),
    assignedRole: z.nativeEnum(OnboardingTaskRole).default(OnboardingTaskRole.CANDIDATE),
    assigneeId: z.string().uuid().optional(),
    dueDate: z.string().datetime().or(z.date()),
    requiresDocument: z.boolean().default(false),
    orderIndex: z.number().int().default(0),
  }),
});

export const updateOnboardingTaskSchema = z.object({
  params: z.object({
    taskId: z.string().uuid(),
  }),
  body: z.object({
    status: z.nativeEnum(OnboardingTaskStatus).optional(),
    documentUrl: z.string().url().or(z.string().min(5)).optional(),
  }),
});

export const verifyOnboardingTaskSchema = z.object({
  params: z.object({
    taskId: z.string().uuid(),
  }),
  body: z.object({
    verified: z.boolean(),
    notes: z.string().optional(),
  }),
});

export const getOnboardingByIdSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const listOnboardingsSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    status: z.nativeEnum(OnboardingStatus).optional(),
    candidateId: z.string().uuid().optional(),
    employeeId: z.string().uuid().optional(),
  }),
});
