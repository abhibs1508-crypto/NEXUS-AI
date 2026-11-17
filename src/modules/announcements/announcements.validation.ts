import { z } from 'zod';

export const createAnnouncementSchema = z.object({
  title: z.string().min(3).max(255),
  content: z.string().min(5),
  priority: z.enum(['LOW', 'NORMAL', 'HIGH', 'CRITICAL']).optional(),
  isPinned: z.boolean().optional(),
  requiresAcknowledgement: z.boolean().optional(),
  targetScope: z.enum(['ALL', 'DEPARTMENT', 'LOCATION', 'SPECIFIC']).optional(),
  targetIds: z.array(z.string()).optional(),
  scheduledAt: z.string().datetime().optional(),
  expiresAt: z.string().datetime().optional(),
  attachments: z.array(z.object({
    fileName: z.string(),
    fileUrl: z.string().url(),
    fileSize: z.number().int().positive(),
    fileType: z.string(),
  })).optional(),
});

export const updateAnnouncementSchema = z.object({
  title: z.string().min(3).max(255).optional(),
  content: z.string().min(5).optional(),
  priority: z.enum(['LOW', 'NORMAL', 'HIGH', 'CRITICAL']).optional(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'SCHEDULED', 'ARCHIVED']).optional(),
  isPinned: z.boolean().optional(),
  requiresAcknowledgement: z.boolean().optional(),
  targetScope: z.enum(['ALL', 'DEPARTMENT', 'LOCATION', 'SPECIFIC']).optional(),
  expiresAt: z.string().datetime().optional(),
});
