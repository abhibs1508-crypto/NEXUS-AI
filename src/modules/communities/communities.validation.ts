import { z } from 'zod';

export const createCommunitySchema = z.object({
  name: z.string().min(2).max(150),
  slug: z.string().min(2).max(150),
  description: z.string().optional(),
  communityType: z.enum(['INTEREST', 'DEPARTMENT', 'LEADERSHIP', 'PROJECT']).optional(),
  isPrivate: z.boolean().optional(),
  avatarUrl: z.string().url().optional(),
});

export const createCommunityPostSchema = z.object({
  title: z.string().min(3).max(255),
  content: z.string().min(5),
  isPinned: z.boolean().optional(),
});

export const createCommunityCommentSchema = z.object({
  content: z.string().min(1),
});
