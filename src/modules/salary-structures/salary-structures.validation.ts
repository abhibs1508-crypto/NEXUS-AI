import { z } from 'zod';
import { StructureItemValueType } from './salary-structures.types';

const valueTypeValues = Object.values(StructureItemValueType) as [
  string,
  ...string[],
];

const structureItemInputSchema = z.object({
  salaryComponentId: z.string().uuid('Invalid salary component ID'),
  value: z.number().nonnegative('Component value cannot be negative'),
  valueType: z.enum(valueTypeValues).optional().default('FIXED'),
  displayOrder: z.number().int().min(1).optional().default(1),
});

export const salaryStructureIdParamSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid salary structure ID'),
  }),
});

export const listSalaryStructuresQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(20),
    search: z.string().trim().optional(),
    isActive: z
      .enum(['true', 'false'])
      .transform((v) => v === 'true')
      .optional(),
  }),
});

export const createSalaryStructureSchema = z.object({
  body: z.object({
    name: z
      .string()
      .trim()
      .min(2, 'Structure name must be at least 2 characters')
      .max(150),
    description: z.string().trim().max(500).nullable().optional(),
    isActive: z.boolean().optional().default(true),
    items: z.array(structureItemInputSchema).optional().default([]),
  }),
});

export const updateSalaryStructureSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid salary structure ID'),
  }),
  body: z
    .object({
      name: z.string().trim().min(2).max(150).optional(),
      description: z.string().trim().max(500).nullable().optional(),
      isActive: z.boolean().optional(),
      items: z.array(structureItemInputSchema).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field must be provided for update',
    }),
});
