import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';

export type DepartmentWithRelations = Prisma.DepartmentGetPayload<{
  include: {
    parentDepartment: {
      select: { id: true; name: true };
    };
    subDepartments: {
      select: { id: true; name: true; status: true };
    };
    _count: {
      select: { teams: true; employees: true };
    };
  };
}>;

const departmentInclude = {
  parentDepartment: {
    select: { id: true, name: true },
  },
  subDepartments: {
    select: { id: true, name: true, status: true },
  },
  _count: {
    select: { teams: true, employees: true },
  },
} satisfies Prisma.DepartmentInclude;

export class DepartmentsRepository {
  public async findAllByOrganization(params: {
    organizationId: string;
    page: number;
    limit: number;
    search?: string;
    status?: string;
    parentDepartmentId?: string;
    sortBy: 'name' | 'createdAt' | 'updatedAt';
    sortOrder: 'asc' | 'desc';
  }): Promise<{ departments: DepartmentWithRelations[]; total: number }> {
    const where: Prisma.DepartmentWhereInput = {
      organizationId: params.organizationId,
      ...(params.status ? { status: params.status } : {}),
      ...(params.parentDepartmentId
        ? { parentDepartmentId: params.parentDepartmentId }
        : {}),
      ...(params.search
        ? {
            OR: [
              { name: { contains: params.search } },
              { description: { contains: params.search } },
            ],
          }
        : {}),
    };

    const skip = (params.page - 1) * params.limit;

    const [departments, total] = await prisma.$transaction([
      prisma.department.findMany({
        where,
        include: departmentInclude,
        orderBy: { [params.sortBy]: params.sortOrder },
        skip,
        take: params.limit,
      }),
      prisma.department.count({ where }),
    ]);

    return { departments, total };
  }

  public async findByIdAndOrganization(
    id: string,
    organizationId: string
  ): Promise<DepartmentWithRelations | null> {
    return prisma.department.findFirst({
      where: { id, organizationId },
      include: departmentInclude,
    });
  }

  public async findByNameAndOrganization(
    name: string,
    organizationId: string
  ): Promise<{ id: string } | null> {
    return prisma.department.findUnique({
      where: {
        organizationId_name: {
          organizationId,
          name,
        },
      },
      select: { id: true },
    });
  }

  public async create(data: {
    organizationId: string;
    name: string;
    description?: string;
    parentDepartmentId?: string | null;
    status: string;
  }): Promise<DepartmentWithRelations> {
    return prisma.department.create({
      data: {
        organizationId: data.organizationId,
        name: data.name,
        description: data.description,
        parentDepartmentId: data.parentDepartmentId ?? null,
        status: data.status,
      },
      include: departmentInclude,
    });
  }

  public async update(
    id: string,
    data: {
      name?: string;
      description?: string | null;
      parentDepartmentId?: string | null;
      status?: string;
    }
  ): Promise<DepartmentWithRelations> {
    return prisma.department.update({
      where: { id },
      data,
      include: departmentInclude,
    });
  }

  public async delete(id: string): Promise<void> {
    await prisma.department.delete({
      where: { id },
    });
  }
}

export const departmentsRepository = new DepartmentsRepository();
