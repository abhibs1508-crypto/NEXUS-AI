import {
  Prisma,
  SalaryComponent,
  SalaryStructure,
  SalaryStructureItem,
} from '@prisma/client';
import { prisma } from '../../config/database';
import { SalaryStructureItemInputDto } from './salary-structures.types';

export type SalaryStructureWithDetails = SalaryStructure & {
  items: (SalaryStructureItem & {
    salaryComponent: SalaryComponent;
  })[];
  _count: {
    employeeSalaries: number;
  };
};

const structureInclude = {
  items: {
    include: {
      salaryComponent: true,
    },
    orderBy: {
      displayOrder: 'asc' as const,
    },
  },
  _count: {
    select: {
      employeeSalaries: true,
    },
  },
} satisfies Prisma.SalaryStructureInclude;

export class SalaryStructuresRepository {
  public async findAllByOrganization(params: {
    organizationId: string;
    page: number;
    limit: number;
    search?: string;
    isActive?: boolean;
  }): Promise<{ structures: SalaryStructureWithDetails[]; total: number }> {
    const where: Prisma.SalaryStructureWhereInput = {
      organizationId: params.organizationId,
      ...(params.isActive !== undefined ? { isActive: params.isActive } : {}),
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

    const [structures, total] = await prisma.$transaction([
      prisma.salaryStructure.findMany({
        where,
        include: structureInclude,
        orderBy: { name: 'asc' },
        skip,
        take: params.limit,
      }),
      prisma.salaryStructure.count({ where }),
    ]);

    return { structures, total };
  }

  public async findByIdAndOrganization(
    id: string,
    organizationId: string
  ): Promise<SalaryStructureWithDetails | null> {
    return prisma.salaryStructure.findFirst({
      where: { id, organizationId },
      include: structureInclude,
    });
  }

  public async findByNameAndOrganization(
    name: string,
    organizationId: string
  ): Promise<SalaryStructure | null> {
    return prisma.salaryStructure.findUnique({
      where: {
        organizationId_name: {
          organizationId,
          name,
        },
      },
    });
  }

  public async findOrganizationComponentsByIds(
    organizationId: string,
    componentIds: string[]
  ): Promise<SalaryComponent[]> {
    if (componentIds.length === 0) {
      return [];
    }
    return prisma.salaryComponent.findMany({
      where: {
        organizationId,
        id: { in: componentIds },
      },
    });
  }

  public async create(data: {
    organizationId: string;
    name: string;
    description?: string | null;
    isActive: boolean;
    items: SalaryStructureItemInputDto[];
  }): Promise<SalaryStructureWithDetails> {
    return prisma.salaryStructure.create({
      data: {
        organizationId: data.organizationId,
        name: data.name,
        description: data.description ?? null,
        isActive: data.isActive,
        items: {
          create: data.items.map((item, idx) => ({
            salaryComponentId: item.salaryComponentId,
            value: item.value,
            valueType: item.valueType ?? 'FIXED',
            displayOrder: item.displayOrder ?? idx + 1,
          })),
        },
      },
      include: structureInclude,
    });
  }

  public async update(
    id: string,
    data: {
      name?: string;
      description?: string | null;
      isActive?: boolean;
      items?: SalaryStructureItemInputDto[];
    }
  ): Promise<SalaryStructureWithDetails> {
    return prisma.$transaction(async (tx) => {
      if (data.items !== undefined) {
        await tx.salaryStructureItem.deleteMany({
          where: { salaryStructureId: id },
        });
      }

      return tx.salaryStructure.update({
        where: { id },
        data: {
          ...(data.name !== undefined ? { name: data.name } : {}),
          ...(data.description !== undefined
            ? { description: data.description }
            : {}),
          ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
          ...(data.items !== undefined
            ? {
                items: {
                  create: data.items.map((item, idx) => ({
                    salaryComponentId: item.salaryComponentId,
                    value: item.value,
                    valueType: item.valueType ?? 'FIXED',
                    displayOrder: item.displayOrder ?? idx + 1,
                  })),
                },
              }
            : {}),
        },
        include: structureInclude,
      });
    });
  }

  public async delete(id: string): Promise<void> {
    await prisma.salaryStructure.delete({
      where: { id },
    });
  }
}

export const salaryStructuresRepository = new SalaryStructuresRepository();
