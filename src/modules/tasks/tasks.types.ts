import { TaskPriority, TaskStatus } from '@prisma/client';

export interface TaskDto {
  id: string;
  projectId: string;
  assignedTo: string | null;
  reporterId: string | null;
  parentTaskId: string | null;
  title: string;
  description: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  startDate: Date | null;
  dueDate: Date | null;
  completedAt: Date | null;
  storyPoints: number | null;
  estimatedHours: number | null;
  actualHours: number;
  createdAt: Date;
  updatedAt: Date;
  project?: { id: string; name: string; code: string };
  assignee?: {
    id: string;
    employeeCode: string;
    user: { firstName: string; lastName: string; email: string };
  } | null;
  reporter?: {
    id: string;
    employeeCode: string;
    user: { firstName: string; lastName: string; email: string };
  } | null;
  subtasks?: TaskDto[];
  comments?: TaskCommentDto[];
  attachments?: TaskAttachmentDto[];
}

export interface TaskCommentDto {
  id: string;
  taskId: string;
  employeeId: string;
  comment: string;
  createdAt: Date;
  employee?: {
    id: string;
    employeeCode: string;
    user: { firstName: string; lastName: string; email: string };
  };
}

export interface TaskAttachmentDto {
  id: string;
  taskId: string;
  fileUrl: string;
  uploadedBy: string;
  createdAt: Date;
  uploader?: {
    id: string;
    employeeCode: string;
    user: { firstName: string; lastName: string; email: string };
  };
}

export interface CreateTaskInput {
  projectId: string;
  assignedTo?: string;
  reporterId?: string;
  parentTaskId?: string;
  title: string;
  description?: string;
  priority?: TaskPriority;
  status?: TaskStatus;
  startDate?: string | Date;
  dueDate?: string | Date;
  storyPoints?: number;
  estimatedHours?: number;
}

export interface UpdateTaskInput {
  assignedTo?: string | null;
  reporterId?: string | null;
  parentTaskId?: string | null;
  title?: string;
  description?: string;
  priority?: TaskPriority;
  status?: TaskStatus;
  startDate?: string | Date | null;
  dueDate?: string | Date | null;
  storyPoints?: number | null;
  estimatedHours?: number | null;
  actualHours?: number;
}

export interface ListTasksQuery {
  page?: number;
  limit?: number;
  projectId?: string;
  assignedTo?: string;
  reporterId?: string;
  priority?: TaskPriority;
  status?: TaskStatus;
  search?: string;
}

export interface KanbanBoardDto {
  projectId?: string;
  columns: {
    BACKLOG: TaskDto[];
    TODO: TaskDto[];
    IN_PROGRESS: TaskDto[];
    IN_REVIEW: TaskDto[];
    BLOCKED: TaskDto[];
    COMPLETED: TaskDto[];
  };
  counts: {
    BACKLOG: number;
    TODO: number;
    IN_PROGRESS: number;
    IN_REVIEW: number;
    BLOCKED: number;
    COMPLETED: number;
    TOTAL: number;
  };
}
