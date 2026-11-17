import {
  Employee,
  EmployeeSalary,
  Prisma,
  SalaryComponent,
  SalaryRevision,
  SalaryStructure,
  SalaryStructureItem,
} from '@prisma/client';
import { prisma } from '../../config/database';

export type EmployeeSalaryWithDetails = EmployeeSalary & {
  employee: Employee & {
    user: {
      firstName: string;
      lastName: string;
    };
  };
  salaryStructure: SalaryStructure & {
    items: (SalaryStructureItem & {
      salaryComponent: SalaryComponent;
    })[];
  };
};

const employeeSalaryInclude = {
  employee: {
    include: {
      user: {
        select: {
          firstName: true,
          lastName: true,
        },
      },
    },
  },
  salaryStructure: {
    include: {
      items: {
        include: {
          salaryComponent: true,
        },
        orderBy: {
          displayOrder: 'asc' as const,
        },
      },
    },
  },
} satisfies Prisma.EmployeeSalaryInclude;

export class EmployeeSalaryRepository {
  public async findActiveByEmployeeId(
    employeeId: string,
    organizationId: string
  ): Promise<EmployeeSalaryWithDetails | null> {
    return prisma.employeeSalary.findFirst({
      where: {
        employeeId,
        organizationId,
        isActive: true,
      },
      include: employeeSalaryInclude,
    });
  }

  public async findEmployeeById(
    employeeId: string,
    organizationId: string
  ): Promise<Employee | null> {
    return prisma.employee.findFirst({
      where: { id: employeeId, organizationId },
    });
  }

  public async findSalaryStructureById(
    structureId: string,
    organizationId: string
  ): Promise<
    | (SalaryStructure & {
        items: (SalaryStructureItem & {
          salaryComponent: SalaryComponent;
        })[];
      })
    | null
  > {
    return prisma.salaryStructure.findFirst({
      where: { id: structureId, organizationId },
      include: {
        items: {
          include: {
            salaryComponent: true,
          },
          orderBy: {
            displayOrder: 'asc',
          },
        },
      },
    });
  }

  public async findRevisionsByEmployeeId(
    employeeId: string,
    organizationId: string
  ): Promise<SalaryRevision[]> {
    return prisma.salaryRevision.findMany({
      where: { employeeId, organizationId },
      orderBy: { effectiveDate: 'desc' },
    });
  }

  public async assignSalary(data: {
    organizationId: string;
    employeeId: string;
    salaryStructureId: string;
    annualCTC: number;
    monthlyGross: number;
    monthlyNetExpected: number;
    effectiveFrom: Date;
    effectiveTo?: Date | null;
    actorId: string;
    reason?: string | null;
    isRevision?: boolean;
    previousCTC?: number;
  }): Promise<EmployeeSalaryWithDetails> {
    return prisma.$transaction(async (tx) => {
      // Deactivate any currently active salary assignment for this employee
      await tx.employeeSalary.updateMany({
        where: {
          employeeId: data.employeeId,
          organizationId: data.organizationId,
          isActive: true,
        },
        data: {
          isActive: false,
          effectiveTo: data.effectiveFrom,
        },
      });

      const newSalary = await tx.employeeSalary.create({
        data: {
          organizationId: data.organizationId,
          employeeId: data.employeeId,
          salaryStructureId: data.salaryStructureId,
          annualCTC: data.annualCTC,
          monthlyGross: data.monthlyGross,
          monthlyNetExpected: data.monthlyNetExpected,
          effectiveFrom: data.effectiveFrom,
          effectiveTo: data.effectiveTo ?? null,
          isActive: true,
        },
        include: employeeSalaryInclude,
      });

      // Record revision entry
      await tx.salaryRevision.create({
        data: {
          organizationId: data.organizationId,
          employeeId: data.employeeId,
          previousCTC: data.previousCTC ?? 0,
          newCTC: data.annualCTC,
          effectiveDate: data.effectiveFrom,
          reason: data.reason ?? (data.isRevision ? 'Salary revision' : 'Initial salary assignment'),
          approvedById: data.actorId,
        },
      });

      return newSalary;
    });
  }

  public async updateSalary(
    salaryId: string,
    data: Prisma.EmployeeSalaryUpdateInput
  ): Promise<EmployeeSalaryWithDetails> {
    return prisma.employeeSalary.update({
      where: { id: salaryId },
      data,
      include: employeeSalaryInclude,
    });
  }
}

export const employeeSalaryRepository = new EmployeeSalaryRepository();
