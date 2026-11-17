import { TaskStatus } from '@prisma/client';
import { AppError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { projectsRepository } from '../projects/projects.repository';
import { projectsService } from '../projects/projects.service';
import { TasksRepository, tasksRepository } from './tasks.repository';
import {
  CreateTaskInput,
  KanbanBoardDto,
  ListTasksQuery,
  TaskDto,
  UpdateTaskInput,
} from './tasks.types';

export class TasksService {
  constructor(private readonly repository: TasksRepository = tasksRepository) {}

  public async createTask(organizationId: string, input: CreateTaskInput) {
    const project = await projectsRepository.findById(organizationId, input.projectId);
    if (!project) {
      throw AppError.notFound(
        ErrorCode.PROJECT_NOT_FOUND,
        `Project with id '${input.projectId}' not found`
      );
    }

    if (input.parentTaskId) {
      const parent = await this.repository.findById(organizationId, input.parentTaskId);
      if (!parent) {
        throw AppError.notFound(
          ErrorCode.PARENT_TASK_NOT_FOUND,
          `Parent task with id '${input.parentTaskId}' not found`
        );
      }
    }

    const created = await this.repository.create(input);

    await this.repository.recalculateProjectCompletion(input.projectId);
    await projectsService.calculateProjectHealth(organizationId, input.projectId);

    await auditService.record({
      organizationId,
      action: 'TASK_CREATED',
      resource: 'tasks',
      resourceId: created.id,
      newValue: {
        projectId: created.projectId,
        title: created.title,
        priority: created.priority,
        status: created.status,
      },
    });

    return created;
  }

  public async getTaskById(organizationId: string, id: string) {
    const task = await this.repository.findById(organizationId, id);
    if (!task) {
      throw AppError.notFound(ErrorCode.TASK_NOT_FOUND, `Task with id '${id}' not found`);
    }
    return task;
  }

  public async listTasks(organizationId: string, query: ListTasksQuery) {
    return this.repository.list(organizationId, query);
  }

  public async updateTask(organizationId: string, id: string, input: UpdateTaskInput) {
    const existing = await this.repository.findById(organizationId, id);
    if (!existing) {
      throw AppError.notFound(ErrorCode.TASK_NOT_FOUND, `Task with id '${id}' not found`);
    }

    if (input.parentTaskId && input.parentTaskId !== existing.parentTaskId) {
      if (input.parentTaskId === id) {
        throw AppError.badRequest(ErrorCode.BAD_REQUEST, 'A task cannot be its own parent');
      }
      const parent = await this.repository.findById(organizationId, input.parentTaskId);
      if (!parent) {
        throw AppError.notFound(
          ErrorCode.PARENT_TASK_NOT_FOUND,
          `Parent task with id '${input.parentTaskId}' not found`
        );
      }
    }

    const isCompleting = input.status === 'COMPLETED' && existing.status !== 'COMPLETED';

    const updated = await this.repository.update(id, input);

    // Recalculate project completion percentage and health
    await this.repository.recalculateProjectCompletion(existing.projectId);
    await projectsService.calculateProjectHealth(organizationId, existing.projectId);

    await auditService.record({
      organizationId,
      action: isCompleting ? 'TASK_COMPLETED' : 'TASK_UPDATED',
      resource: 'tasks',
      resourceId: id,
      oldValue: { status: existing.status, priority: existing.priority },
      newValue: { status: updated.status, priority: updated.priority },
    });

    return updated;
  }

  public async getKanbanBoard(
    organizationId: string,
    projectId?: string
  ): Promise<KanbanBoardDto> {
    if (projectId) {
      const project = await projectsRepository.findById(organizationId, projectId);
      if (!project) {
        throw AppError.notFound(
          ErrorCode.PROJECT_NOT_FOUND,
          `Project with id '${projectId}' not found`
        );
      }
    }

    const tasks = await this.repository.getKanbanTasks(organizationId, projectId);

    const columns: Record<TaskStatus, TaskDto[]> = {
      BACKLOG: [],
      TODO: [],
      IN_PROGRESS: [],
      IN_REVIEW: [],
      BLOCKED: [],
      COMPLETED: [],
    };

    tasks.forEach((t) => {
      if (columns[t.status]) {
        columns[t.status].push(t as unknown as TaskDto);
      }
    });

    return {
      projectId,
      columns,
      counts: {
        BACKLOG: columns.BACKLOG.length,
        TODO: columns.TODO.length,
        IN_PROGRESS: columns.IN_PROGRESS.length,
        IN_REVIEW: columns.IN_REVIEW.length,
        BLOCKED: columns.BLOCKED.length,
        COMPLETED: columns.COMPLETED.length,
        TOTAL: tasks.length,
      },
    };
  }

  public async addComment(
    organizationId: string,
    taskId: string,
    employeeId: string,
    comment: string
  ) {
    const task = await this.repository.findById(organizationId, taskId);
    if (!task) {
      throw AppError.notFound(ErrorCode.TASK_NOT_FOUND, `Task with id '${taskId}' not found`);
    }

    return this.repository.addComment(taskId, employeeId, comment);
  }

  public async addAttachment(
    organizationId: string,
    taskId: string,
    uploadedBy: string,
    fileUrl: string
  ) {
    const task = await this.repository.findById(organizationId, taskId);
    if (!task) {
      throw AppError.notFound(ErrorCode.TASK_NOT_FOUND, `Task with id '${taskId}' not found`);
    }

    return this.repository.addAttachment(taskId, uploadedBy, fileUrl);
  }
}

export const tasksService = new TasksService();
