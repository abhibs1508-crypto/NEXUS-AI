import { z } from 'zod';

export const submitFeedbackSchema = z.object({
  recipientId: z.string().uuid().optional(),
  feedbackType: z.enum(['MANAGER', 'ANONYMOUS', 'UPWARD', 'PEER', 'CULTURE', 'SUGGESTION']).optional(),
  category: z.string().min(2).max(100),
  content: z.string().min(5),
  isAnonymous: z.boolean().optional(),
});

export const actionFeedbackSchema = z.object({
  status: z.enum(['REVIEWED', 'ACTIONED']),
  actionNotes: z.string().min(3),
});
