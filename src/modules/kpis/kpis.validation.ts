import { z } from 'zod';

export const createKpiTemplateSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters').max(150),
    description: z.string().max(500).optional(),
    unit: z.string().min(1).max(50),
    weight: z.number().positive('Weight must be positive').optional().default(1),
    isActive: z.boolean().optional().default(true),
  }),
});

export const assignEmployeeKpiSchema = z.object({
  body: z.object({
    employeeId: z.string().uuid('Invalid employee ID format'),
    kpiTemplateId: z.string().uuid('Invalid KPI template ID format'),
    targetValue: z.number().positive('Target value must be positive'),
    actualValue: z.number().min(0, 'Actual value cannot be negative').optional().default(0),
    weight: z.number().positive('Weight must be positive').optional(),
  }),
});

export const updateEmployeeKpiSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid employee KPI ID format'),
  }),
  body: z.object({
    actualValue: z.number().min(0, 'Actual value cannot be negative'),
    targetValue: z.number().positive().optional(),
  }),
});

export const getEmployeeKpisSchema = z.object({
  params: z.object({
    employeeId: z.string().uuid('Invalid employee ID format'),
  }),
});
