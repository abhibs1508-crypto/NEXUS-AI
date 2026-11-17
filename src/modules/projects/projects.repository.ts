import { Prisma, Project, ProjectMember, ProjectMilestone } from '@prisma/client';
import { prisma } from '../../config/database';
import {
  AddProjectMemberInput,
  AddProjectMilestoneInput,
  CreateProjectInput,
  ListProjectsQuery,
  UpdateProjectInput,
} from './projects.types';

export class ProjectsRepository {
  public async create(organizationId: string, data: CreateProjectInput): Promise<Project> {
    const budgetAmount = data.budget ?? 0;
    return prisma.$transaction(async (tx) => {
      const project = await tx.project.create({
        data: {
          organizationId,
          clientId: data.clientId,
          name: data.name,
          code: data.code,
          description: data.description,
          budget: budgetAmount,
          startDate: new Date(data.startDate),
          endDate: new Date(data.endDate),
          projectManagerId: data.projectManagerId,
          status: data.status ?? 'PLANNED',
          health: 'GREEN',
          completionPercentage: 0,
        },
      });

      // Automatically initialize project budget record
      await tx.projectBudget.create({
        data: {
          projectId: project.id,
          plannedBudget: budgetAmount,
          actualCost: 0,
          forecastCost: budgetAmount,
          remainingBudget: budgetAmount,
          burnRate: 0,
        },
      });

      return project;
    });
  }

  public async findById(organizationId: string, id: string) {
    return prisma.project.findFirst({
      where: { id, organizationId },
      include: {
        client: { select: { id: true, name: true, industry: true } },
        projectManager: {
          select: {
            id: true,
            employeeCode: true,
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
        members: {
          include: {
            employee: {
              select: {
                id: true,
                employeeCode: true,
                user: { select: { firstName: true, lastName: true, email: true } },
                designation: { select: { title: true } },
              },
            },
          },
        },
        milestones: {
          orderBy: { targetDate: 'asc' },
        },
        budgetDetails: true,
        _count: {
          select: {
            tasks: true,
            timesheetEntries: true,
            expenses: true,
          },
        },
      },
    });
  }

  public async findByCode(organizationId: string, code: string): Promise<Project | null> {
    return prisma.project.findUnique({
      where: {
        organizationId_code: {
          organizationId,
          code,
        },
      },
    });
  }

  public async list(organizationId: string, query: ListProjectsQuery) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.ProjectWhereInput = {
      organizationId,
      ...(query.status ? { status: query.status } : {}),
      ...(query.health ? { health: query.health } : {}),
      ...(query.clientId ? { clientId: query.clientId } : {}),
      ...(query.projectManagerId ? { projectManagerId: query.projectManagerId } : {}),
      ...(query.search
        ? {
            OR: [
              { name: { contains: query.search } },
              { code: { contains: query.search } },
              { description: { contains: query.search } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.project.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          client: { select: { id: true, name: true } },
          projectManager: {
            select: {
              id: true,
              employeeCode: true,
              user: { select: { firstName: true, lastName: true, email: true } },
            },
          },
          _count: { select: { members: true, milestones: true, tasks: true } },
        },
      }),
      prisma.project.count({ where }),
    ]);

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) || 1 };
  }

  public async update(
    _organizationId: string,
    id: string,
    data: UpdateProjectInput
  ): Promise<Project> {
    return prisma.project.update({
      where: { id },
      data: {
        ...(data.clientId !== undefined ? { clientId: data.clientId } : {}),
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.code !== undefined ? { code: data.code } : {}),
        ...(data.description !== undefined ? { description: data.description } : {}),
        ...(data.budget !== undefined ? { budget: data.budget } : {}),
        ...(data.startDate ? { startDate: new Date(data.startDate) } : {}),
        ...(data.endDate ? { endDate: new Date(data.endDate) } : {}),
        ...(data.actualEndDate !== undefined
          ? { actualEndDate: data.actualEndDate ? new Date(data.actualEndDate) : null }
          : {}),
        ...(data.projectManagerId !== undefined ? { projectManagerId: data.projectManagerId } : {}),
        ...(data.status !== undefined ? { status: data.status } : {}),
        ...(data.health !== undefined ? { health: data.health } : {}),
        ...(data.completionPercentage !== undefined ? { completionPercentage: data.completionPercentage } : {}),
      },
      include: {
        client: { select: { id: true, name: true } },
        projectManager: {
          select: {
            id: true,
            employeeCode: true,
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
      },
    });
  }

  public async addMember(projectId: string, data: AddProjectMemberInput): Promise<ProjectMember> {
    return prisma.projectMember.create({
      data: {
        projectId,
        employeeId: data.employeeId,
        role: data.role,
        allocationPercentage: data.allocationPercentage ?? 100,
        startDate: new Date(data.startDate),
        endDate: data.endDate ? new Date(data.endDate) : null,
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

  public async findMember(projectId: string, employeeId: string): Promise<ProjectMember | null> {
    return prisma.projectMember.findUnique({
      where: {
        projectId_employeeId: {
          projectId,
          employeeId,
        },
      },
    });
  }

  public async addMilestone(
    projectId: string,
    data: AddProjectMilestoneInput
  ): Promise<ProjectMilestone> {
    return prisma.projectMilestone.create({
      data: {
        projectId,
        title: data.title,
        description: data.description,
        targetDate: new Date(data.targetDate),
        status: data.status ?? 'PENDING',
        weight: data.weight ?? 1.0,
      },
    });
  }

  public async getHealthMetrics(projectId: string) {
    const [project, tasks, milestones, budget, expenses] = await Promise.all([
      prisma.project.findUnique({
        where: { id: projectId },
        select: {
          id: true,
          budget: true,
          startDate: true,
          endDate: true,
          completionPercentage: true,
          status: true,
        },
      }),
      prisma.task.findMany({
        where: { projectId },
        select: { id: true, status: true, priority: true },
      }),
      prisma.projectMilestone.findMany({
        where: { projectId },
        select: { id: true, status: true, weight: true },
      }),
      prisma.projectBudget.findUnique({
        where: { projectId },
      }),
      prisma.projectExpense.aggregate({
        where: { projectId },
        _sum: { amount: true },
      }),
    ]);

    return { project, tasks, milestones, budget, expenses };
  }

  public async getAllForDeliveryDashboard(organizationId: string) {
    return prisma.project.findMany({
      where: { organizationId },
      select: {
        id: true,
        code: true,
        name: true,
        status: true,
        health: true,
        completionPercentage: true,
        startDate: true,
        endDate: true,
        budget: true,
        client: { select: { name: true } },
        projectManager: {
          select: {
            user: { select: { firstName: true, lastName: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}

export const projectsRepository = new ProjectsRepository();
