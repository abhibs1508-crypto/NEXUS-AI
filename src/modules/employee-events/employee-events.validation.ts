import { z } from 'zod';

export const createCompanyEventSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().optional(),
  eventType: z.enum(['TOWN_HALL', 'WORKSHOP', 'TRAINING', 'CULTURE', 'CELEBRATION', 'HACKATHON']).optional(),
  location: z.string().optional(),
  isVirtual: z.boolean().optional(),
  meetingUrl: z.string().url().optional(),
  startsAt: z.string().datetime(),
  endsAt: z.string().datetime(),
  capacity: z.number().int().positive().optional(),
  workflowInstanceId: z.string().uuid().optional(),
});

export const submitEventFeedbackSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comments: z.string().optional(),
});
