import { z } from 'zod';

export const createClientSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(150),
    industry: z.string().max(100).optional(),
    website: z.string().url().max(255).optional().or(z.literal('')),
    contractValue: z.number().min(0).optional().default(0),
    accountManagerId: z.string().uuid().optional(),
    status: z.enum(['ACTIVE', 'INACTIVE', 'LEAD', 'CHURNED']).optional().default('ACTIVE'),
  }),
});

export const updateClientSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    name: z.string().min(2).max(150).optional(),
    industry: z.string().max(100).optional(),
    website: z.string().url().max(255).optional().or(z.literal('')),
    contractValue: z.number().min(0).optional(),
    accountManagerId: z.string().uuid().nullable().optional(),
    status: z.enum(['ACTIVE', 'INACTIVE', 'LEAD', 'CHURNED']).optional(),
  }),
});

export const getClientByIdSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const listClientsSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(20),
    search: z.string().optional(),
    status: z.string().optional(),
    industry: z.string().optional(),
  }),
});

export const createClientContactSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    name: z.string().min(2).max(150),
    email: z.string().email().max(255),
    phone: z.string().max(50).optional(),
    designation: z.string().max(100).optional(),
    isPrimary: z.boolean().optional().default(false),
  }),
});
