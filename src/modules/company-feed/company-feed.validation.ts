import { z } from 'zod';

export const createFeedPostSchema = z.object({
  content: z.string().min(1),
  feedType: z.enum(['PUBLIC', 'DEPARTMENT', 'PRIVATE_GROUP', 'LEADERSHIP']).optional(),
  departmentId: z.string().uuid().optional(),
  groupId: z.string().uuid().optional(),
  isPinned: z.boolean().optional(),
  mediaUrls: z.array(z.string().url()).optional(),
  tags: z.array(z.string()).optional(),
  mentionedUserIds: z.array(z.string().uuid()).optional(),
});

export const createFeedCommentSchema = z.object({
  content: z.string().min(1),
  parentId: z.string().uuid().optional(),
});

export const addReactionSchema = z.object({
  reactionType: z.enum(['LIKE', 'LOVE', 'CELEBRATE', 'INSIGHTFUL', 'SUPPORT', 'THANK_YOU']),
});
