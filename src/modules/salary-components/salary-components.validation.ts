import { z } from 'zod';
import {
  SalaryCalculationType,
  SalaryComponentType,
} from './salary-components.types';

const componentTypeValues = Object.values(SalaryComponentType) as [
  string,
  ...string[],
];
const calculationTypeValues = Object.values(SalaryCalculationType) as [
  string,
  ...string[],
];

export const salaryComponentIdParamSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid salary component ID'),
  }),
});

export const listSalaryComponentsQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(20),
    search: z.string().trim().optional(),
    componentType: z.enum(componentTypeValues).optional(),
    isActive: z
      .enum(['true', 'false'])
      .transform((v) => v === 'true')
      .optional(),
  }),
});

export const createSalaryComponentSchema = z.object({
  body: z.object({
    name: z
      .string()
      .trim()
      .min(2, 'Component name must be at least 2 characters')
      .max(150),
    code: z
      .string()
      .trim()
      .min(2, 'Component code must be at least 2 characters')
      .max(50)
      .transform((v) => v.toUpperCase()),
    componentType: z.enum(componentTypeValues),
    calculationType: z.enum(calculationTypeValues).optional().default('FIXED'),
    isTaxable: z.boolean().optional().default(true),
    isActive: z.boolean().optional().default(true),
    description: z.string().trim().max(500).nullable().optional(),
  }),
});

export const updateSalaryComponentSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid salary component ID'),
  }),
  body: z
    .object({
      name: z.string().trim().min(2).max(150).optional(),
      code: z
        .string()
        .trim()
        .min(2)
        .max(50)
        .transform((v) => v.toUpperCase())
        .optional(),
      componentType: z.enum(componentTypeValues).optional(),
      calculationType: z.enum(calculationTypeValues).optional(),
      isTaxable: z.boolean().optional(),
      isActive: z.boolean().optional(),
      description: z.string().trim().max(500).nullable().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field must be provided for update',
    }),
});
