import { Goal, GoalUpdate, PrismaClient } from '@prisma/client';
import { prisma as defaultPrisma } from '../../config/database';
import { CreateGoalDto, ListGoalsQueryDto, UpdateGoalDto } from './goals.types';

export type GoalWithRelations = Goal & {
  employee: {
    id: string;
    employeeCode: string;
    user: {
      firstName: string;
      lastName: string;
    };
  };
  department?: {
    id: string;
    name: string;
  } | null;
  team?: {
    id: string;
    name: string;
  } | null;
  updates?: GoalUpdate[];
};

export class GoalsRepository {
  constructor(private readonly prisma: PrismaClient = defaultPrisma) {}

  public async create(
    organizationId: string,
    data: CreateGoalDto & { progressPercentage: number; status: string }
  ): Promise<GoalWithRelations> {
    return this.prisma.goal.create({
      data: {
        organizationId,
        employeeId: data.employeeId,
        departmentId: data.departmentId,
        teamId: data.teamId,
        title: data.title,
        description: data.description,
        goalType: data.goalType ?? 'INDIVIDUAL',
        targetValue: data.targetValue,
        currentValue: data.currentValue ?? 0,
        progressPercentage: data.progressPercentage,
        status: data.status,
        startDate: new Date(data.startDate),
        dueDate: new Date(data.dueDate),
      },
      include: {
        employee: {
          select: {
            id: true,
            employeeCode: true,
            user: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
        },
        department: {
          select: {
            id: true,
            name: true,
          },
        },
        team: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }

  public async findById(organizationId: string, id: string): Promise<GoalWithRelations | null> {
    return this.prisma.goal.findFirst({
      where: {
        id,
        organizationId,
      },
      include: {
        employee: {
          select: {
            id: true,
            employeeCode: true,
            user: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
        },
        department: {
          select: {
            id: true,
            name: true,
          },
        },
        team: {
          select: {
            id: true,
            name: true,
          },
        },
        updates: {
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });
  }

  public async findMany(
    organizationId: string,
    query: ListGoalsQueryDto
  ): Promise<{ items: GoalWithRelations[]; total: number }> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where = {
      organizationId,
      ...(query.employeeId ? { employeeId: query.employeeId } : {}),
      ...(query.departmentId ? { departmentId: query.departmentId } : {}),
      ...(query.teamId ? { teamId: query.teamId } : {}),
      ...(query.goalType ? { goalType: query.goalType } : {}),
      ...(query.status ? { status: query.status } : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.goal.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          employee: {
            select: {
              id: true,
              employeeCode: true,
              user: {
                select: {
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
          department: {
            select: {
              id: true,
              name: true,
            },
          },
          team: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      }),
      this.prisma.goal.count({ where }),
    ]);

    return { items, total };
  }

  public async update(
    _organizationId: string,
    id: string,
    data: UpdateGoalDto & { progressPercentage?: number }
  ): Promise<GoalWithRelations> {
    return this.prisma.goal.update({
      where: {
        id,
      },
      data: {
        ...(data.title ? { title: data.title } : {}),
        ...(data.description !== undefined ? { description: data.description } : {}),
        ...(data.targetValue !== undefined ? { targetValue: data.targetValue } : {}),
        ...(data.currentValue !== undefined ? { currentValue: data.currentValue } : {}),
        ...(data.progressPercentage !== undefined ? { progressPercentage: data.progressPercentage } : {}),
        ...(data.status ? { status: data.status } : {}),
        ...(data.dueDate ? { dueDate: new Date(data.dueDate) } : {}),
      },
      include: {
        employee: {
          select: {
            id: true,
            employeeCode: true,
            user: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
        },
        department: {
          select: {
            id: true,
            name: true,
          },
        },
        team: {
          select: {
            id: true,
            name: true,
          },
        },
        updates: {
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });
  }

  public async addProgressUpdate(
    organizationId: string,
    goalId: string,
    employeeId: string,
    comment: string,
    progressPercentage: number
  ): Promise<GoalUpdate> {
    return this.prisma.goalUpdate.create({
      data: {
        organizationId,
        goalId,
        employeeId,
        comment,
        progressPercentage,
      },
    });
  }
}

export const goalsRepository = new GoalsRepository();
