import { OnboardingStatus, OnboardingTaskStatus, Prisma, PrismaClient } from '@prisma/client';
import { prisma as defaultPrisma } from '../../config/database';
import { AddOnboardingTaskInput, OnboardingFilterQuery, UpdateOnboardingTaskInput } from './onboarding.types';

export class OnboardingRepository {
  constructor(private readonly prisma: PrismaClient = defaultPrisma) {}

  public async findById(organizationId: string, id: string) {
    return this.prisma.onboardingWorkflow.findFirst({
      where: { id, organizationId },
      include: {
        candidate: { select: { id: true, firstName: true, lastName: true, email: true } },
        employee: {
          select: {
            id: true,
            employeeCode: true,
            user: { select: { firstName: true, lastName: true, email: true } },
            department: { select: { id: true, name: true } },
            designation: { select: { id: true, title: true } },
          },
        },
        buddy: {
          select: {
            id: true,
            user: { select: { firstName: true, lastName: true } },
          },
        },
        itAdmin: {
          select: {
            id: true,
            user: { select: { firstName: true, lastName: true } },
          },
        },
        tasks: {
          orderBy: { orderIndex: 'asc' },
          include: {
            assignee: { select: { id: true, user: { select: { firstName: true, lastName: true } } } },
            verifiedBy: { select: { id: true, user: { select: { firstName: true, lastName: true } } } },
          },
        },
      },
    });
  }

  public async addTask(workflowId: string, input: AddOnboardingTaskInput) {
    return this.prisma.onboardingTask.create({
      data: {
        workflowId,
        title: input.title,
        description: input.description,
        category: input.category ?? 'DOCUMENTATION',
        assignedRole: input.assignedRole ?? 'CANDIDATE',
        assigneeId: input.assigneeId,
        dueDate: new Date(input.dueDate),
        requiresDocument: input.requiresDocument ?? false,
        orderIndex: input.orderIndex ?? 0,
        status: 'PENDING',
      },
    });
  }

  public async updateTask(taskId: string, input: UpdateOnboardingTaskInput) {
    return this.prisma.onboardingTask.update({
      where: { id: taskId },
      data: {
        ...(input.status && { status: input.status }),
        ...(input.documentUrl !== undefined && { documentUrl: input.documentUrl }),
      },
    });
  }

  public async verifyTask(taskId: string, verified: boolean, verifiedById: string) {
    const status: OnboardingTaskStatus = verified ? 'COMPLETED' : 'REJECTED';
    return this.prisma.onboardingTask.update({
      where: { id: taskId },
      data: {
        status,
        verifiedById: verified ? verifiedById : null,
        verifiedAt: verified ? new Date() : null,
      },
    });
  }

  public async recalculateWorkflowProgress(workflowId: string) {
    const tasks = await this.prisma.onboardingTask.findMany({
      where: { workflowId },
      select: { status: true },
    });

    if (tasks.length === 0) return 100;

    const completed = tasks.filter((t) => t.status === 'COMPLETED' || t.status === 'SKIPPED').length;
    const progressPercentage = Math.round((completed / tasks.length) * 100);

    const isAllCompleted = progressPercentage === 100;
    const newStatus: OnboardingStatus = isAllCompleted ? 'COMPLETED' : 'IN_PROGRESS';

    await this.prisma.onboardingWorkflow.update({
      where: { id: workflowId },
      data: {
        progressPercentage,
        status: newStatus,
        ...(isAllCompleted && { actualCompletionDate: new Date() }),
      },
    });

    return progressPercentage;
  }

  public async findMany(organizationId: string, query: OnboardingFilterQuery) {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 20));
    const skip = (page - 1) * limit;

    const where: Prisma.OnboardingWorkflowWhereInput = {
      organizationId,
      ...(query.status && { status: query.status }),
      ...(query.candidateId && { candidateId: query.candidateId }),
      ...(query.employeeId && { employeeId: query.employeeId }),
    };

    const [total, items] = await Promise.all([
      this.prisma.onboardingWorkflow.count({ where }),
      this.prisma.onboardingWorkflow.findMany({
        where,
        skip,
        take: limit,
        orderBy: { startDate: 'desc' },
        include: {
          candidate: { select: { id: true, firstName: true, lastName: true, email: true } },
          employee: {
            select: {
              id: true,
              employeeCode: true,
              user: { select: { firstName: true, lastName: true } },
            },
          },
          _count: { select: { tasks: true } },
        },
      }),
    ]);

    return {
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}

export const onboardingRepository = new OnboardingRepository();
