import { z } from 'zod';

export const createLeadershipProgramSchema = z.object({
  body: z.object({
    title: z.string().min(3).max(150),
    description: z.string().optional(),
    cohortName: z.string().min(2).max(100),
    startDate: z.string().datetime(),
    endDate: z.string().datetime(),
    status: z.enum(['UPCOMING', 'ACTIVE', 'COMPLETED']).optional(),
  }),
});

export const enrollLeadershipParticipantSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    employeeId: z.string().uuid(),
  }),
});

export const createOrUpdateLeadershipProfileSchema = z.object({
  body: z.object({
    employeeId: z.string().uuid(),
    targetRole: z.string().min(2).max(120),
    mentorId: z.string().uuid().optional(),
    currentProgramId: z.string().uuid().optional(),
    flightRisk: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
    strengths: z.array(z.string()).optional(),
    developmentAreas: z.array(z.string()).optional(),
  }),
});

export const evaluateLeadershipReadinessSchema = z.object({
  params: z.object({
    employeeId: z.string().uuid(),
  }),
  body: z.object({
    strategicThinking: z.number().min(0).max(100),
    peopleManagement: z.number().min(0).max(100),
    conflictResolution: z.number().min(0).max(100),
    deliveryExecution: z.number().min(0).max(100),
    executiveCommunication: z.number().min(0).max(100),
    capstoneProjectScore: z.number().min(0).max(100).optional(),
    mentorFeedbackRating: z.number().min(1).max(5).optional(),
  }),
});

export const getLeadershipProfileSchema = z.object({
  params: z.object({
    employeeId: z.string().uuid(),
  }),
});
