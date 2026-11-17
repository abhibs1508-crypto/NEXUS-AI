import { KeyResult, Objective, PrismaClient } from '@prisma/client';
import { prisma as defaultPrisma } from '../../config/database';
import { CreateKeyResultDto, CreateObjectiveDto, ListObjectivesQueryDto, UpdateKeyResultDto } from './okrs.types';

export type ObjectiveWithRelations = Objective & {
  employee: {
    id: string;
    employeeCode: string;
    user: {
      firstName: string;
      lastName: string;
    };
  };
  keyResults: KeyResult[];
};

export class OkrsRepository {
  constructor(private readonly prisma: PrismaClient = defaultPrisma) {}

  public async createObjective(
    organizationId: string,
    data: CreateObjectiveDto
  ): Promise<ObjectiveWithRelations> {
    return this.prisma.objective.create({
      data: {
        organizationId,
        employeeId: data.employeeId,
        title: data.title,
        description: data.description,
        quarter: data.quarter,
        year: data.year,
        status: 'ACTIVE',
        keyResults: data.keyResults && data.keyResults.length > 0
          ? {
              create: data.keyResults.map((kr) => {
                const currentVal = kr.currentValue ?? 0;
                const progress = Math.min(100, Math.round((currentVal / kr.targetValue) * 100 * 100) / 100);
                return {
                  organizationId,
                  title: kr.title,
                  targetValue: kr.targetValue,
                  currentValue: currentVal,
                  progressPercentage: progress,
                  status: progress >= 100 ? 'COMPLETED' : 'ACTIVE',
                };
              }),
            }
          : undefined,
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
        keyResults: true,
      },
    });
  }

  public async findObjectiveById(
    organizationId: string,
    id: string
  ): Promise<ObjectiveWithRelations | null> {
    return this.prisma.objective.findFirst({
      where: { id, organizationId },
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
        keyResults: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });
  }

  public async findObjectives(
    organizationId: string,
    query: ListObjectivesQueryDto
  ): Promise<{ items: ObjectiveWithRelations[]; total: number }> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where = {
      organizationId,
      ...(query.employeeId ? { employeeId: query.employeeId } : {}),
      ...(query.quarter ? { quarter: query.quarter } : {}),
      ...(query.year ? { year: query.year } : {}),
      ...(query.status ? { status: query.status } : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.objective.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ year: 'desc' }, { quarter: 'desc' }, { createdAt: 'desc' }],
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
          keyResults: {
            orderBy: { createdAt: 'asc' },
          },
        },
      }),
      this.prisma.objective.count({ where }),
    ]);

    return { items, total };
  }

  public async addKeyResult(
    organizationId: string,
    objectiveId: string,
    data: CreateKeyResultDto & { progressPercentage: number; status: string }
  ): Promise<KeyResult> {
    return this.prisma.keyResult.create({
      data: {
        organizationId,
        objectiveId,
        title: data.title,
        targetValue: data.targetValue,
        currentValue: data.currentValue ?? 0,
        progressPercentage: data.progressPercentage,
        status: data.status,
      },
    });
  }

  public async findKeyResultById(
    organizationId: string,
    id: string
  ): Promise<KeyResult | null> {
    return this.prisma.keyResult.findFirst({
      where: { id, organizationId },
    });
  }

  public async updateKeyResult(
    _organizationId: string,
    id: string,
    data: UpdateKeyResultDto & { progressPercentage: number; status: string }
  ): Promise<KeyResult> {
    return this.prisma.keyResult.update({
      where: { id },
      data: {
        currentValue: data.currentValue,
        progressPercentage: data.progressPercentage,
        status: data.status,
      },
    });
  }

  public async updateObjectiveStatus(
    _organizationId: string,
    id: string,
    status: string
  ): Promise<void> {
    await this.prisma.objective.update({
      where: { id },
      data: { status },
    });
  }
}

export const okrsRepository = new OkrsRepository();
