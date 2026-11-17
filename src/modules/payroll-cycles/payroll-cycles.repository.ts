import { PayrollCycle, Prisma } from '@prisma/client';
import { prisma } from '../../config/database';

export type PayrollCycleWithCount = PayrollCycle & {
  _count: {
    payrollRuns: number;
  };
};

const cycleInclude = {
  _count: {
    select: {
      payrollRuns: true,
    },
  },
} satisfies Prisma.PayrollCycleInclude;

export class PayrollCyclesRepository {
  public async findAllByOrganization(params: {
    organizationId: string;
    page: number;
    limit: number;
    year?: number;
    status?: string;
  }): Promise<{ cycles: PayrollCycleWithCount[]; total: number }> {
    const where: Prisma.PayrollCycleWhereInput = {
      organizationId: params.organizationId,
      ...(params.year ? { year: params.year } : {}),
      ...(params.status ? { status: params.status } : {}),
    };

    const skip = (params.page - 1) * params.limit;

    const [cycles, total] = await prisma.$transaction([
      prisma.payrollCycle.findMany({
        where,
        include: cycleInclude,
        orderBy: [{ year: 'desc' }, { month: 'desc' }],
        skip,
        take: params.limit,
      }),
      prisma.payrollCycle.count({ where }),
    ]);

    return { cycles, total };
  }

  public async findByIdAndOrganization(
    id: string,
    organizationId: string
  ): Promise<PayrollCycleWithCount | null> {
    return prisma.payrollCycle.findFirst({
      where: { id, organizationId },
      include: cycleInclude,
    });
  }

  public async findByMonthYear(
    organizationId: string,
    month: number,
    year: number
  ): Promise<PayrollCycle | null> {
    return prisma.payrollCycle.findUnique({
      where: {
        organizationId_month_year: {
          organizationId,
          month,
          year,
        },
      },
    });
  }

  public async create(data: {
    organizationId: string;
    name: string;
    month: number;
    year: number;
    startDate: Date;
    endDate: Date;
    status?: string;
  }): Promise<PayrollCycleWithCount> {
    return prisma.payrollCycle.create({
      data: {
        organizationId: data.organizationId,
        name: data.name,
        month: data.month,
        year: data.year,
        startDate: data.startDate,
        endDate: data.endDate,
        status: data.status ?? 'DRAFT',
      },
      include: cycleInclude,
    });
  }

  public async update(
    id: string,
    data: Prisma.PayrollCycleUpdateInput
  ): Promise<PayrollCycleWithCount> {
    return prisma.payrollCycle.update({
      where: { id },
      data,
      include: cycleInclude,
    });
  }
}

export const payrollCyclesRepository = new PayrollCyclesRepository();
