import { Employee, Organization, PayrollRun, Payslip, Prisma } from '@prisma/client';
import { prisma } from '../../config/database';

export type PayslipWithDetails = Payslip & {
  employee: Employee & {
    user: {
      firstName: string;
      lastName: string;
    };
    department: { name: string } | null;
    designation: { title: string } | null;
  };
  payrollRun: PayrollRun;
  organization: Organization;
};

const payslipInclude = {
  employee: {
    include: {
      user: {
        select: {
          firstName: true,
          lastName: true,
        },
      },
      department: { select: { name: true } },
      designation: { select: { title: true } },
    },
  },
  payrollRun: true,
  organization: true,
} satisfies Prisma.PayslipInclude;

export class PayslipsRepository {
  public async findEmployeeByUserId(
    userId: string,
    organizationId: string
  ): Promise<Employee | null> {
    return prisma.employee.findFirst({
      where: { userId, organizationId },
    });
  }

  public async findByIdAndOrganization(
    id: string,
    organizationId: string
  ): Promise<PayslipWithDetails | null> {
    return prisma.payslip.findFirst({
      where: { id, organizationId },
      include: payslipInclude,
    });
  }

  public async findAllByEmployee(params: {
    employeeId: string;
    organizationId: string;
    page: number;
    limit: number;
    year?: number;
    month?: number;
  }): Promise<{ items: PayslipWithDetails[]; total: number }> {
    const where: Prisma.PayslipWhereInput = {
      organizationId: params.organizationId,
      employeeId: params.employeeId,
      ...(params.year ? { year: params.year } : {}),
      ...(params.month ? { month: params.month } : {}),
    };

    const skip = (params.page - 1) * params.limit;

    const [items, total] = await prisma.$transaction([
      prisma.payslip.findMany({
        where,
        include: payslipInclude,
        orderBy: [{ year: 'desc' }, { month: 'desc' }],
        skip,
        take: params.limit,
      }),
      prisma.payslip.count({ where }),
    ]);

    return { items, total };
  }
}

export const payslipsRepository = new PayslipsRepository();
