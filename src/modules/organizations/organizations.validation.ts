import { z } from 'zod';

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const organizationSettingsPartialSchema = z.object({
  timezone: z.string().trim().min(1).max(64).optional(),
  locale: z.string().trim().min(2).max(20).optional(),
  mfaRequired: z.boolean().optional(),
  sessionTimeoutMinutes: z.number().int().min(5).max(10080).optional(),
  allowUserInvites: z.boolean().optional(),
  branding: z
    .object({
      primaryColor: z.string().trim().max(32).optional(),
      secondaryColor: z.string().trim().max(32).optional(),
      customDomain: z.string().trim().max(150).optional(),
    })
    .optional(),
  features: z.record(z.string(), z.boolean()).optional(),
});

export const createOrganizationSchema = z.object({
  body: z.object({
    name: z
      .string()
      .trim()
      .min(2, 'Organization name must be at least 2 characters')
      .max(150),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .regex(slugRegex, 'Slug must be lowercase alphanumeric with hyphens')
      .min(2)
      .max(100)
      .optional(),
    domain: z.string().trim().toLowerCase().max(150).optional(),
    industry: z.string().trim().max(100).optional(),
    size: z.string().trim().max(50).optional(),
    logoUrl: z.string().trim().url('Logo URL must be a valid URL').max(500).optional(),
    settings: organizationSettingsPartialSchema.optional(),
  }),
});

export const updateOrganizationSchema = z.object({
  params: z.object({
    organizationId: z.string().uuid('Invalid organization ID').optional(),
  }),
  body: z.object({
    name: z.string().trim().min(2).max(150).optional(),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .regex(slugRegex, 'Slug must be lowercase alphanumeric with hyphens')
      .min(2)
      .max(100)
      .optional(),
    domain: z.string().trim().toLowerCase().max(150).nullable().optional(),
    industry: z.string().trim().max(100).nullable().optional(),
    size: z.string().trim().max(50).nullable().optional(),
    logoUrl: z.string().trim().url('Logo URL must be a valid URL').max(500).nullable().optional(),
  }),
});

export const updateOrganizationSettingsSchema = z.object({
  params: z.object({
    organizationId: z.string().uuid('Invalid organization ID').optional(),
  }),
  body: organizationSettingsPartialSchema,
});

export const organizationIdParamSchema = z.object({
  params: z.object({
    organizationId: z.string().uuid('Invalid organization ID'),
  }),
});
