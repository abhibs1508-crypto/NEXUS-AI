import { Department, Designation, Employee, EmployeeSalary, PayrollCycle, PayrollRun, Prisma } from '@prisma/client';
import { prisma } from '../../config/database';

export type EmployeeWithSalaryAndDepartment = Employee & {
  user: {
    firstName: string;
    lastName: string;
  };
  department: Department | null;
  designation: Designation | null;
  employeeSalaries: EmployeeSalary[];
};

export class CompensationRepository {
  public async getEmployeesWithActiveSalary(
    organizationId: string,
    departmentId?: string
  ): Promise<EmployeeWithSalaryAndDepartment[]> {
    const where: Prisma.EmployeeWhereInput = {
      organizationId,
      status: 'ACTIVE',
      ...(departmentId ? { departmentId } : {}),
      employeeSalaries: {
        some: {
          isActive: true,
        },
      },
    };

    return prisma.employee.findMany({
      where,
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
        department: true,
        designation: true,
        employeeSalaries: {
          where: { isActive: true },
        },
      },
      orderBy: { employeeCode: 'asc' },
    });
  }

  public async getCompletedPayrollRuns(
    organizationId: string
  ): Promise<(PayrollRun & { payrollCycle: PayrollCycle })[]> {
    return prisma.payrollRun.findMany({
      where: {
        organizationId,
        payrollCycle: {
          status: { in: ['COMPLETED', 'LOCKED'] },
        },
      },
      include: {
        payrollCycle: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 500,
    });
  }
}

export const compensationRepository = new CompensationRepository();
