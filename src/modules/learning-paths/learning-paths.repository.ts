import { LearningPath, LearningPathStep, LearningPathEnrollment, Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import {
  AddLearningPathStepDto,
  CreateLearningPathDto,
  LearningPathFilterQuery,
  UpdateLearningPathDto,
} from './learning-paths.types';

export class LearningPathsRepository {
  public async createPath(
    organizationId: string,
    data: CreateLearningPathDto
  ): Promise<LearningPath> {
    const code = data.code || `LP-${Date.now().toString(36).toUpperCase()}`;
    const slug = data.slug || data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    return prisma.learningPath.create({
      data: {
        organizationId,
        title: data.title,
        slug,
        code,
        description: data.description,
        targetRole: data.targetRole,
        departmentId: data.departmentId,
        level: data.level ?? 'INTERMEDIATE',
        status: data.status ?? 'DRAFT',
        estimatedHours: data.estimatedHours ?? 40,
        steps: data.steps
          ? {
              create: data.steps.map((s) => ({
                courseId: s.courseId,
                stepOrder: s.stepOrder,
                isMandatory: s.isMandatory ?? true,
                prerequisites: (s.prerequisites as Prisma.InputJsonValue) ?? undefined,
              })),
            }
          : undefined,
      },
      include: {
        steps: {
          include: { course: true },
          orderBy: { stepOrder: 'asc' },
        },
      },
    });
  }

  public async findPathById(organizationId: string, id: string): Promise<Record<string, unknown> | null> {
    return prisma.learningPath.findFirst({
      where: { id, organizationId },
      include: {
        steps: {
          include: {
            course: {
              include: {
                category: true,
                modules: { include: { contents: true } },
              },
            },
          },
          orderBy: { stepOrder: 'asc' },
        },
        _count: {
          select: { enrollments: true },
        },
      },
    });
  }

  public async updatePath(
    _organizationId: string,
    id: string,
    data: UpdateLearningPathDto
  ): Promise<LearningPath> {
    return prisma.learningPath.update({
      where: { id },
      data: {
        ...(data.title && { title: data.title }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.targetRole !== undefined && { targetRole: data.targetRole }),
        ...(data.departmentId !== undefined && { departmentId: data.departmentId }),
        ...(data.level && { level: data.level }),
        ...(data.status && { status: data.status }),
        ...(data.estimatedHours !== undefined && { estimatedHours: data.estimatedHours }),
      },
      include: {
        steps: { include: { course: true }, orderBy: { stepOrder: 'asc' } },
      },
    });
  }

  public async listPaths(
    organizationId: string,
    filters: LearningPathFilterQuery
  ): Promise<{ paths: LearningPath[]; total: number }> {
    const page = filters.page ?? 1;
    const limit = filters.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.LearningPathWhereInput = {
      organizationId,
      ...(filters.targetRole && { targetRole: filters.targetRole }),
      ...(filters.departmentId && { departmentId: filters.departmentId }),
      ...(filters.level && { level: filters.level }),
      ...(filters.status && { status: filters.status }),
      ...(filters.search && {
        OR: [
          { title: { contains: filters.search } },
          { code: { contains: filters.search } },
          { description: { contains: filters.search } },
        ],
      }),
    };

    const [paths, total] = await Promise.all([
      prisma.learningPath.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          steps: { include: { course: true }, orderBy: { stepOrder: 'asc' } },
          _count: { select: { enrollments: true, steps: true } },
        },
      }),
      prisma.learningPath.count({ where }),
    ]);

    return { paths, total };
  }

  public async addStep(learningPathId: string, data: AddLearningPathStepDto): Promise<LearningPathStep> {
    return prisma.learningPathStep.create({
      data: {
        learningPathId,
        courseId: data.courseId,
        stepOrder: data.stepOrder,
        isMandatory: data.isMandatory ?? true,
        prerequisites: (data.prerequisites as Prisma.InputJsonValue) ?? undefined,
      },
      include: {
        course: true,
      },
    });
  }

  public async enroll(
    organizationId: string,
    learningPathId: string,
    employeeId: string
  ): Promise<LearningPathEnrollment> {
    return prisma.learningPathEnrollment.create({
      data: {
        organizationId,
        learningPathId,
        employeeId,
        status: 'ENROLLED',
      },
      include: {
        learningPath: true,
      },
    });
  }

  public async findEnrollment(
    learningPathId: string,
    employeeId: string
  ): Promise<LearningPathEnrollment | null> {
    return prisma.learningPathEnrollment.findUnique({
      where: {
        learningPathId_employeeId: {
          learningPathId,
          employeeId,
        },
      },
    });
  }
}

export const learningPathsRepository = new LearningPathsRepository();
