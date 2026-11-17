import { z } from 'zod';

export const createTaskSchema = z.object({
  body: z.object({
    projectId: z.string().uuid(),
    assignedTo: z.string().uuid().optional(),
    reporterId: z.string().uuid().optional(),
    parentTaskId: z.string().uuid().optional(),
    title: z.string().min(2).max(255),
    description: z.string().optional(),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).optional().default('MEDIUM'),
    status: z.enum(['BACKLOG', 'TODO', 'IN_PROGRESS', 'IN_REVIEW', 'BLOCKED', 'COMPLETED']).optional().default('BACKLOG'),
    startDate: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).optional(),
    dueDate: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).optional(),
    storyPoints: z.number().int().min(0).optional(),
    estimatedHours: z.number().min(0).optional(),
  }),
});

export const updateTaskSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    assignedTo: z.string().uuid().nullable().optional(),
    reporterId: z.string().uuid().nullable().optional(),
    parentTaskId: z.string().uuid().nullable().optional(),
    title: z.string().min(2).max(255).optional(),
    description: z.string().optional(),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).optional(),
    status: z.enum(['BACKLOG', 'TODO', 'IN_PROGRESS', 'IN_REVIEW', 'BLOCKED', 'COMPLETED']).optional(),
    startDate: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).nullable().optional(),
    dueDate: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).nullable().optional(),
    storyPoints: z.number().int().min(0).nullable().optional(),
    estimatedHours: z.number().min(0).nullable().optional(),
    actualHours: z.number().min(0).optional(),
  }),
});

export const getTaskByIdSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const listTasksSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(20),
    projectId: z.string().uuid().optional(),
    assignedTo: z.string().uuid().optional(),
    reporterId: z.string().uuid().optional(),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).optional(),
    status: z.enum(['BACKLOG', 'TODO', 'IN_PROGRESS', 'IN_REVIEW', 'BLOCKED', 'COMPLETED']).optional(),
    search: z.string().optional(),
  }),
});

export const kanbanBoardSchema = z.object({
  query: z.object({
    projectId: z.string().uuid().optional(),
  }),
});

export const addTaskCommentSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    comment: z.string().min(1),
  }),
});

export const addTaskAttachmentSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    fileUrl: z.string().url().max(500),
  }),
});
