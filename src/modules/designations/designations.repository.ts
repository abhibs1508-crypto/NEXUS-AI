import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';

export type DesignationWithCounts = Prisma.DesignationGetPayload<{
  include: {
    _count: {
      select: { employees: true };
    };
  };
}>;

const designationInclude = {
  _count: {
    select: { employees: true },
  },
} satisfies Prisma.DesignationInclude;

export class DesignationsRepository {
  public async findAllByOrganization(params: {
    organizationId: string;
    page: number;
    limit: number;
    search?: string;
    level?: number;
    sortBy: 'title' | 'level' | 'createdAt';
    sortOrder: 'asc' | 'desc';
  }): Promise<{ designations: DesignationWithCounts[]; total: number }> {
    const where: Prisma.DesignationWhereInput = {
      organizationId: params.organizationId,
      ...(params.level !== undefined ? { level: params.level } : {}),
      ...(params.search
        ? {
            OR: [
              { title: { contains: params.search } },
              { description: { contains: params.search } },
            ],
          }
        : {}),
    };

    const skip = (params.page - 1) * params.limit;

    const [designations, total] = await prisma.$transaction([
      prisma.designation.findMany({
        where,
        include: designationInclude,
        orderBy: { [params.sortBy]: params.sortOrder },
        skip,
        take: params.limit,
      }),
      prisma.designation.count({ where }),
    ]);

    return { designations, total };
  }

  public async findByIdAndOrganization(
    id: string,
    organizationId: string
  ): Promise<DesignationWithCounts | null> {
    return prisma.designation.findFirst({
      where: { id, organizationId },
      include: designationInclude,
    });
  }

  public async findByTitleAndOrganization(
    title: string,
    organizationId: string
  ): Promise<{ id: string } | null> {
    return prisma.designation.findUnique({
      where: {
        organizationId_title: {
          organizationId,
          title,
        },
      },
      select: { id: true },
    });
  }

  public async create(data: {
    organizationId: string;
    title: string;
    level: number;
    description?: string;
  }): Promise<DesignationWithCounts> {
    return prisma.designation.create({
      data: {
        organizationId: data.organizationId,
        title: data.title,
        level: data.level,
        description: data.description,
      },
      include: designationInclude,
    });
  }

  public async update(
    id: string,
    data: {
      title?: string;
      level?: number;
      description?: string | null;
    }
  ): Promise<DesignationWithCounts> {
    return prisma.designation.update({
      where: { id },
      data,
      include: designationInclude,
    });
  }

  public async delete(id: string): Promise<void> {
    await prisma.designation.delete({
      where: { id },
    });
  }
}

export const designationsRepository = new DesignationsRepository();
