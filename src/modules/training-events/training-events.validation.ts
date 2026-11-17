import { z } from 'zod';

export const createTrainingEventSchema = z.object({
  body: z.object({
    title: z.string().min(3).max(200),
    courseId: z.string().uuid().optional(),
    description: z.string().optional(),
    eventType: z.enum(['INSTRUCTOR_LED', 'VIRTUAL', 'WORKSHOP']).optional(),
    instructorId: z.string().uuid().optional(),
    instructorName: z.string().max(120).optional(),
    location: z.string().max(200).optional(),
    meetingUrl: z.string().url().optional(),
    startTime: z.string().datetime(),
    endTime: z.string().datetime(),
    capacity: z.number().int().positive().optional(),
    isCompliance: z.boolean().optional(),
  }),
});

export const updateTrainingEventSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    title: z.string().min(3).max(200).optional(),
    description: z.string().optional(),
    eventType: z.enum(['INSTRUCTOR_LED', 'VIRTUAL', 'WORKSHOP']).optional(),
    instructorId: z.string().uuid().optional(),
    instructorName: z.string().max(120).optional(),
    location: z.string().max(200).optional(),
    meetingUrl: z.string().url().optional(),
    startTime: z.string().datetime().optional(),
    endTime: z.string().datetime().optional(),
    capacity: z.number().int().positive().optional(),
    status: z.enum(['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']).optional(),
    isCompliance: z.boolean().optional(),
  }),
});

export const recordAttendanceSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    employeeId: z.string().uuid(),
    status: z.enum(['REGISTERED', 'ATTENDED', 'ABSENT', 'EXCUSED']),
    feedbackRating: z.number().int().min(1).max(5).optional(),
    feedbackNotes: z.string().optional(),
    attendedMinutes: z.number().int().min(0).optional(),
  }),
});

export const getTrainingEventByIdSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const listTrainingEventsSchema = z.object({
  query: z.object({
    eventType: z.enum(['INSTRUCTOR_LED', 'VIRTUAL', 'WORKSHOP']).optional(),
    status: z.enum(['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']).optional(),
    isCompliance: z.string().transform((v) => v === 'true').optional(),
    startDate: z.string().datetime().optional(),
    endDate: z.string().datetime().optional(),
    page: z.string().transform((v) => parseInt(v, 10)).optional(),
    limit: z.string().transform((v) => parseInt(v, 10)).optional(),
  }),
});
