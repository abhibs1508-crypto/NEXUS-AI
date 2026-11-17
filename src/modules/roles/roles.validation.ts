import { z } from 'zod';

const roleNameSchema = z
  .string()
  .trim()
  .min(2, 'Role name must be at least 2 characters')
  .max(100, 'Role name must not exceed 100 characters')
  .regex(
    /^[A-Za-z0-9_ -]+$/,
    'Role name may only contain letters, numbers, spaces, underscores, and hyphens'
  );

export const createRoleSchema = z.object({
  body: z.object({
    name: roleNameSchema,
    description: z.string().trim().max(500).optional(),
    permissions: z.array(z.string().trim().min(1)).optional(),
  }),
});

export const updateRoleSchema = z.object({
  params: z.object({
    roleId: z.string().uuid('Invalid role ID'),
  }),
  body: z.object({
    name: roleNameSchema.optional(),
    description: z.string().trim().max(500).nullable().optional(),
  }),
});

export const roleIdParamSchema = z.object({
  params: z.object({
    roleId: z.string().uuid('Invalid role ID'),
  }),
});

export const assignPermissionsSchema = z.object({
  params: z.object({
    roleId: z.string().uuid('Invalid role ID'),
  }),
  body: z.object({
    permissions: z
      .array(z.string().trim().min(1))
      .min(0, 'Permissions array is required'),
  }),
});
