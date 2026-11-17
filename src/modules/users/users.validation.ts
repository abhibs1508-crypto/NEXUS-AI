import { z } from 'zod';

const strongPasswordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters long')
  .max(128, 'Password must not exceed 128 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number')
  .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character');

export const inviteUserSchema = z.object({
  body: z.object({
    email: z.string().trim().toLowerCase().email('Valid email address is required').max(255),
    firstName: z.string().trim().min(1, 'First name is required').max(100),
    lastName: z.string().trim().min(1, 'Last name is required').max(100),
    roles: z.array(z.string().trim().min(1)).optional(),
  }),
});

export const createUserSchema = z.object({
  body: z.object({
    email: z.string().trim().toLowerCase().email('Valid email address is required').max(255),
    firstName: z.string().trim().min(1, 'First name is required').max(100),
    lastName: z.string().trim().min(1, 'Last name is required').max(100),
    password: strongPasswordSchema,
    roles: z.array(z.string().trim().min(1)).optional(),
  }),
});

export const updateUserSchema = z.object({
  params: z.object({
    userId: z.string().uuid('Invalid user ID'),
  }),
  body: z.object({
    firstName: z.string().trim().min(1).max(100).optional(),
    lastName: z.string().trim().min(1).max(100).optional(),
    status: z.enum(['ACTIVE', 'INVITED', 'SUSPENDED', 'DEACTIVATED']).optional(),
  }),
});

export const assignUserRolesSchema = z.object({
  params: z.object({
    userId: z.string().uuid('Invalid user ID'),
  }),
  body: z.object({
    roles: z.array(z.string().trim().min(1)).min(1, 'At least one role must be assigned'),
  }),
});

export const userIdParamSchema = z.object({
  params: z.object({
    userId: z.string().uuid('Invalid user ID'),
  }),
});

export const listUsersQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(20),
    status: z.enum(['ACTIVE', 'INVITED', 'SUSPENDED', 'DEACTIVATED']).optional(),
    search: z.string().trim().max(100).optional(),
  }),
});
