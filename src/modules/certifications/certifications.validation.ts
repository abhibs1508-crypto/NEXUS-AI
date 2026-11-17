import { z } from 'zod';

export const createCertificationSchema = z.object({
  body: z.object({
    name: z.string().min(3).max(150),
    code: z.string().min(2).max(32).optional(),
    courseId: z.string().uuid().optional(),
    description: z.string().optional(),
    issuer: z.enum(['INTERNAL', 'AWS', 'MICROSOFT', 'GOOGLE', 'CISCO', 'COMPTIA', 'OTHER']).optional(),
    type: z.enum(['INTERNAL', 'EXTERNAL', 'COMPLIANCE']).optional(),
    validityMonths: z.number().int().positive().optional(),
    passingScore: z.number().min(0).max(100).optional(),
    badgeUrl: z.string().url().optional(),
  }),
});

export const issueEmployeeCertificationSchema = z.object({
  body: z.object({
    certificationId: z.string().uuid(),
    employeeId: z.string().uuid(),
    certificateNumber: z.string().optional(),
    issueDate: z.string().datetime().optional(),
    expiryDate: z.string().datetime().optional(),
    credentialUrl: z.string().url().optional(),
  }),
});

export const getCertificationByIdSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const verifyCertificateSchema = z.object({
  params: z.object({
    certificateNumber: z.string().min(5),
  }),
});

export const listCertificationsSchema = z.object({
  query: z.object({
    issuer: z.enum(['INTERNAL', 'AWS', 'MICROSOFT', 'GOOGLE', 'CISCO', 'COMPTIA', 'OTHER']).optional(),
    type: z.enum(['INTERNAL', 'EXTERNAL', 'COMPLIANCE']).optional(),
    search: z.string().optional(),
    page: z.string().transform((v) => parseInt(v, 10)).optional(),
    limit: z.string().transform((v) => parseInt(v, 10)).optional(),
  }),
});
