import { Employee, EmployeeLoan, Prisma } from '@prisma/client';
import { prisma } from '../../config/database';

export type EmployeeLoanWithEmployee = EmployeeLoan & {
  employee: Employee & {
    user: {
      firstName: string;
      lastName: string;
    };
    department: { name: string } | null;
  };
};

const loanInclude = {
  employee: {
    include: {
      user: {
        select: {
          firstName: true,
          lastName: true,
        },
      },
      department: { select: { name: true } },
    },
  },
} satisfies Prisma.EmployeeLoanInclude;

export class LoansRepository {
  public async findEmployeeById(
    employeeId: string,
    organizationId: string
  ): Promise<Employee | null> {
    return prisma.employee.findFirst({
      where: { id: employeeId, organizationId },
    });
  }

  public async findByIdAndOrganization(
    id: string,
    organizationId: string
  ): Promise<EmployeeLoanWithEmployee | null> {
    return prisma.employeeLoan.findFirst({
      where: { id, organizationId },
      include: loanInclude,
    });
  }

  public async findAllByOrganization(params: {
    organizationId: string;
    page: number;
    limit: number;
    employeeId?: string;
    status?: string;
  }): Promise<{ items: EmployeeLoanWithEmployee[]; total: number }> {
    const where: Prisma.EmployeeLoanWhereInput = {
      organizationId: params.organizationId,
      ...(params.employeeId ? { employeeId: params.employeeId } : {}),
      ...(params.status ? { status: params.status } : {}),
    };

    const skip = (params.page - 1) * params.limit;

    const [items, total] = await prisma.$transaction([
      prisma.employeeLoan.findMany({
        where,
        include: loanInclude,
        orderBy: { createdAt: 'desc' },
        skip,
        take: params.limit,
      }),
      prisma.employeeLoan.count({ where }),
    ]);

    return { items, total };
  }

  public async create(data: {
    organizationId: string;
    employeeId: string;
    title: string;
    principalAmount: number;
    interestPercentage: number;
    monthlyDeduction: number;
    remainingAmount: number;
    startDate: Date;
    endDate?: Date | null;
  }): Promise<EmployeeLoanWithEmployee> {
    return prisma.employeeLoan.create({
      data: {
        organizationId: data.organizationId,
        employeeId: data.employeeId,
        title: data.title,
        principalAmount: data.principalAmount,
        interestPercentage: data.interestPercentage,
        monthlyDeduction: data.monthlyDeduction,
        remainingAmount: data.remainingAmount,
        startDate: data.startDate,
        endDate: data.endDate ?? null,
        status: 'ACTIVE',
      },
      include: loanInclude,
    });
  }

  public async update(
    id: string,
    data: Prisma.EmployeeLoanUpdateInput
  ): Promise<EmployeeLoanWithEmployee> {
    return prisma.employeeLoan.update({
      where: { id },
      data,
      include: loanInclude,
    });
  }
}

export const loansRepository = new LoansRepository();
