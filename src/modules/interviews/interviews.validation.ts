import { z } from 'zod';
import { InterviewRecommendation, InterviewRoundType, InterviewStatus } from '@prisma/client';

export const scheduleInterviewSchema = z.object({
  body: z.object({
    applicationId: z.string().uuid(),
    roundNumber: z.number().int().positive().default(1),
    roundType: z.nativeEnum(InterviewRoundType).default(InterviewRoundType.TECHNICAL),
    title: z.string().min(2).max(150),
    scheduledStartTime: z.string().datetime().or(z.date()),
    scheduledEndTime: z.string().datetime().or(z.date()),
    meetingLink: z.string().url().or(z.string().min(5)).optional(),
    meetingLocation: z.string().max(200).optional(),
    notes: z.string().optional(),
    panelMemberIds: z
      .array(
        z.object({
          employeeId: z.string().uuid(),
          isLead: z.boolean().default(false),
        })
      )
      .min(1),
  }),
});

export const submitInterviewFeedbackSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    recommendation: z.nativeEnum(InterviewRecommendation),
    technicalRating: z.number().min(1).max(5),
    communicationRating: z.number().min(1).max(5),
    problemSolvingRating: z.number().min(1).max(5),
    cultureFitRating: z.number().min(1).max(5),
    overallRating: z.number().min(1).max(5),
    strengths: z.string().optional(),
    weaknesses: z.string().optional(),
    comments: z.string().optional(),
  }),
});

export const getInterviewByIdSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const listInterviewsSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    applicationId: z.string().uuid().optional(),
    status: z.nativeEnum(InterviewStatus).optional(),
    roundType: z.nativeEnum(InterviewRoundType).optional(),
  }),
});
