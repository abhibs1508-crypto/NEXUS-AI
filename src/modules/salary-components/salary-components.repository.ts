import { Prisma, SalaryComponent } from '@prisma/client';
import { prisma } from '../../config/database';

export type SalaryComponentWithCount = SalaryComponent & {
  _count: {
    structureItems: number;
  };
};

const componentInclude = {
  _count: {
    select: {
      structureItems: true,
    },
  },
} satisfies Prisma.SalaryComponentInclude;

export class SalaryComponentsRepository {
  public async findAllByOrganization(params: {
    organizationId: string;
    page: number;
    limit: number;
    search?: string;
    componentType?: string;
    isActive?: boolean;
  }): Promise<{ components: SalaryComponentWithCount[]; total: number }> {
    const where: Prisma.SalaryComponentWhereInput = {
      organizationId: params.organizationId,
      ...(params.componentType ? { componentType: params.componentType } : {}),
      ...(params.isActive !== undefined ? { isActive: params.isActive } : {}),
      ...(params.search
        ? {
            OR: [
              { name: { contains: params.search } },
              { code: { contains: params.search } },
              { description: { contains: params.search } },
            ],
          }
        : {}),
    };

    const skip = (params.page - 1) * params.limit;

    const [components, total] = await prisma.$transaction([
      prisma.salaryComponent.findMany({
        where,
        include: componentInclude,
        orderBy: [{ componentType: 'asc' }, { name: 'asc' }],
        skip,
        take: params.limit,
      }),
      prisma.salaryComponent.count({ where }),
    ]);

    return { components, total };
  }

  public async findByIdAndOrganization(
    id: string,
    organizationId: string
  ): Promise<SalaryComponentWithCount | null> {
    return prisma.salaryComponent.findFirst({
      where: { id, organizationId },
      include: componentInclude,
    });
  }

  public async findByCodeOrName(
    organizationId: string,
    code: string,
    name: string
  ): Promise<SalaryComponent | null> {
    return prisma.salaryComponent.findFirst({
      where: {
        organizationId,
        OR: [{ code }, { name }],
      },
    });
  }

  public async create(data: {
    organizationId: string;
    name: string;
    code: string;
    componentType: string;
    calculationType: string;
    isTaxable: boolean;
    isActive: boolean;
    description?: string | null;
  }): Promise<SalaryComponentWithCount> {
    return prisma.salaryComponent.create({
      data: {
        organizationId: data.organizationId,
        name: data.name,
        code: data.code,
        componentType: data.componentType,
        calculationType: data.calculationType,
        isTaxable: data.isTaxable,
        isActive: data.isActive,
        description: data.description ?? null,
      },
      include: componentInclude,
    });
  }

  public async update(
    id: string,
    data: Prisma.SalaryComponentUpdateInput
  ): Promise<SalaryComponentWithCount> {
    return prisma.salaryComponent.update({
      where: { id },
      data,
      include: componentInclude,
    });
  }

  public async delete(id: string): Promise<void> {
    await prisma.salaryComponent.delete({
      where: { id },
    });
  }
}

export const salaryComponentsRepository = new SalaryComponentsRepository();
