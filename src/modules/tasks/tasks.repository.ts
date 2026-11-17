import { Prisma, Task, TaskAttachment, TaskComment } from '@prisma/client';
import { prisma } from '../../config/database';
import { CreateTaskInput, ListTasksQuery, UpdateTaskInput } from './tasks.types';

export class TasksRepository {
  public async create(data: CreateTaskInput): Promise<Task> {
    return prisma.task.create({
      data: {
        projectId: data.projectId,
        assignedTo: data.assignedTo,
        reporterId: data.reporterId,
        parentTaskId: data.parentTaskId,
        title: data.title,
        description: data.description,
        priority: data.priority ?? 'MEDIUM',
        status: data.status ?? 'BACKLOG',
        startDate: data.startDate ? new Date(data.startDate) : null,
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
        storyPoints: data.storyPoints,
        estimatedHours: data.estimatedHours,
        actualHours: 0,
      },
      include: {
        project: { select: { id: true, name: true, code: true, organizationId: true } },
        assignee: {
          select: {
            id: true,
            employeeCode: true,
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
        reporter: {
          select: {
            id: true,
            employeeCode: true,
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
      },
    });
  }

  public async findById(organizationId: string, id: string) {
    return prisma.task.findFirst({
      where: {
        id,
        project: { organizationId },
      },
      include: {
        project: { select: { id: true, name: true, code: true, organizationId: true } },
        assignee: {
          select: {
            id: true,
            employeeCode: true,
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
        reporter: {
          select: {
            id: true,
            employeeCode: true,
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
        parentTask: {
          select: { id: true, title: true, status: true, priority: true },
        },
        subtasks: {
          include: {
            assignee: {
              select: {
                id: true,
                employeeCode: true,
                user: { select: { firstName: true, lastName: true, email: true } },
              },
            },
          },
        },
        comments: {
          orderBy: { createdAt: 'desc' },
          include: {
            employee: {
              select: {
                id: true,
                employeeCode: true,
                user: { select: { firstName: true, lastName: true, email: true } },
              },
            },
          },
        },
        attachments: {
          orderBy: { createdAt: 'desc' },
          include: {
            uploader: {
              select: {
                id: true,
                employeeCode: true,
                user: { select: { firstName: true, lastName: true, email: true } },
              },
            },
          },
        },
      },
    });
  }

  public async list(organizationId: string, query: ListTasksQuery) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.TaskWhereInput = {
      project: { organizationId },
      ...(query.projectId ? { projectId: query.projectId } : {}),
      ...(query.assignedTo ? { assignedTo: query.assignedTo } : {}),
      ...(query.reporterId ? { reporterId: query.reporterId } : {}),
      ...(query.priority ? { priority: query.priority } : {}),
      ...(query.status ? { status: query.status } : {}),
      ...(query.search
        ? {
            OR: [
              { title: { contains: query.search } },
              { description: { contains: query.search } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.task.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          project: { select: { id: true, name: true, code: true } },
          assignee: {
            select: {
              id: true,
              employeeCode: true,
              user: { select: { firstName: true, lastName: true, email: true } },
            },
          },
          reporter: {
            select: {
              id: true,
              employeeCode: true,
              user: { select: { firstName: true, lastName: true, email: true } },
            },
          },
          _count: { select: { subtasks: true, comments: true, attachments: true } },
        },
      }),
      prisma.task.count({ where }),
    ]);

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) || 1 };
  }

  public async update(id: string, data: UpdateTaskInput): Promise<Task> {
    return prisma.task.update({
      where: { id },
      data: {
        ...(data.assignedTo !== undefined ? { assignedTo: data.assignedTo } : {}),
        ...(data.reporterId !== undefined ? { reporterId: data.reporterId } : {}),
        ...(data.parentTaskId !== undefined ? { parentTaskId: data.parentTaskId } : {}),
        ...(data.title !== undefined ? { title: data.title } : {}),
        ...(data.description !== undefined ? { description: data.description } : {}),
        ...(data.priority !== undefined ? { priority: data.priority } : {}),
        ...(data.status !== undefined ? { status: data.status } : {}),
        ...(data.startDate !== undefined
          ? { startDate: data.startDate ? new Date(data.startDate) : null }
          : {}),
        ...(data.dueDate !== undefined
          ? { dueDate: data.dueDate ? new Date(data.dueDate) : null }
          : {}),
        ...(data.storyPoints !== undefined ? { storyPoints: data.storyPoints } : {}),
        ...(data.estimatedHours !== undefined ? { estimatedHours: data.estimatedHours } : {}),
        ...(data.actualHours !== undefined ? { actualHours: data.actualHours } : {}),
        ...(data.status === 'COMPLETED' ? { completedAt: new Date() } : {}),
        ...(data.status && data.status !== 'COMPLETED' ? { completedAt: null } : {}),
      },
      include: {
        project: { select: { id: true, name: true, code: true } },
        assignee: {
          select: {
            id: true,
            employeeCode: true,
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
      },
    });
  }

  public async getKanbanTasks(organizationId: string, projectId?: string) {
    return prisma.task.findMany({
      where: {
        project: { organizationId },
        ...(projectId ? { projectId } : {}),
      },
      orderBy: { createdAt: 'desc' },
      include: {
        project: { select: { id: true, name: true, code: true } },
        assignee: {
          select: {
            id: true,
            employeeCode: true,
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
        reporter: {
          select: {
            id: true,
            employeeCode: true,
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
        _count: { select: { subtasks: true, comments: true, attachments: true } },
      },
    });
  }

  public async addComment(
    taskId: string,
    employeeId: string,
    comment: string
  ): Promise<TaskComment> {
    return prisma.taskComment.create({
      data: {
        taskId,
        employeeId,
        comment,
      },
      include: {
        employee: {
          select: {
            id: true,
            employeeCode: true,
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
      },
    });
  }

  public async addAttachment(
    taskId: string,
    uploadedBy: string,
    fileUrl: string
  ): Promise<TaskAttachment> {
    return prisma.taskAttachment.create({
      data: {
        taskId,
        uploadedBy,
        fileUrl,
      },
      include: {
        uploader: {
          select: {
            id: true,
            employeeCode: true,
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
      },
    });
  }

  public async recalculateProjectCompletion(projectId: string): Promise<number> {
    const tasks = await prisma.task.findMany({
      where: { projectId },
      select: { status: true },
    });

    if (tasks.length === 0) return 0;
    const completed = tasks.filter((t) => t.status === 'COMPLETED').length;
    const completionPercentage = Math.round((completed / tasks.length) * 100);

    await prisma.project.update({
      where: { id: projectId },
      data: { completionPercentage },
    });

    return completionPercentage;
  }
}

export const tasksRepository = new TasksRepository();
