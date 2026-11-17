import {
  AttendanceLog,
  Employee,
  EmployeeLoan,
  EmployeeSalary,
  Holiday,
  LeaveRequest,
  LeaveType,
  PayrollCycle,
  PayrollRun,
  Payslip,
  Prisma,
  Reimbursement,
  SalaryComponent,
  SalaryStructure,
  SalaryStructureItem,
  Shift,
} from '@prisma/client';
import { prisma } from '../../config/database';

export type PayrollRunFull = PayrollRun & {
  employee: Employee & {
    user: {
      firstName: string;
      lastName: string;
    };
    department: { name: string } | null;
    designation: { title: string } | null;
  };
  payrollCycle: PayrollCycle;
  payslip: Payslip | null;
};

export type EmployeeWithSalaryForPayroll = Employee & {
  user: {
    firstName: string;
    lastName: string;
  };
  department: { name: string } | null;
  designation: { title: string } | null;
  shift: Shift | null;
  employeeSalaries: (EmployeeSalary & {
    salaryStructure: SalaryStructure & {
      items: (SalaryStructureItem & {
        salaryComponent: SalaryComponent;
      })[];
    };
  })[];
  reimbursements: Reimbursement[];
  employeeLoans: EmployeeLoan[];
  attendanceLogs: AttendanceLog[];
  leaveRequests: (LeaveRequest & {
    leaveType: LeaveType;
  })[];
};

const runInclude = {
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
  payrollCycle: true,
  payslip: true,
} satisfies Prisma.PayrollRunInclude;

export class PayrollRepository {
  public async findCycleById(
    cycleId: string,
    organizationId: string
  ): Promise<PayrollCycle | null> {
    return prisma.payrollCycle.findFirst({
      where: { id: cycleId, organizationId },
    });
  }

  public async findOrganizationDefaultShift(
    organizationId: string
  ): Promise<Shift | null> {
    return prisma.shift.findFirst({
      where: { organizationId, isDefault: true, isActive: true },
    });
  }

  public async findHolidaysBetween(
    organizationId: string,
    startDate: Date,
    endDate: Date
  ): Promise<Holiday[]> {
    return prisma.holiday.findMany({
      where: {
        organizationId,
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
    });
  }

  public async findEmployeesForPayroll(
    organizationId: string,
    startDate: Date,
    endDate: Date
  ): Promise<EmployeeWithSalaryForPayroll[]> {
    return prisma.employee.findMany({
      where: {
        organizationId,
        status: 'ACTIVE',
        employeeSalaries: {
          some: {
            isActive: true,
          },
        },
      },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
        department: {
          select: {
            name: true,
          },
        },
        designation: {
          select: {
            title: true,
          },
        },
        shift: true,
        employeeSalaries: {
          where: { isActive: true },
          include: {
            salaryStructure: {
              include: {
                items: {
                  include: {
                    salaryComponent: true,
                  },
                  orderBy: { displayOrder: 'asc' },
                },
              },
            },
          },
        },
        reimbursements: {
          where: {
            status: 'APPROVED',
          },
        },
        employeeLoans: {
          where: {
            status: 'ACTIVE',
            remainingAmount: { gt: 0 },
          },
        },
        attendanceLogs: {
          where: {
            attendanceDate: {
              gte: startDate,
              lte: endDate,
            },
          },
        },
        leaveRequests: {
          where: {
            status: 'APPROVED',
            startDate: { lte: endDate },
            endDate: { gte: startDate },
          },
          include: {
            leaveType: true,
          },
        },
      },
      orderBy: { employeeCode: 'asc' },
    });
  }

  public async findRunById(
    runId: string,
    organizationId: string
  ): Promise<PayrollRunFull | null> {
    return prisma.payrollRun.findFirst({
      where: { id: runId, organizationId },
      include: runInclude,
    });
  }

  public async findAllRuns(params: {
    organizationId: string;
    page: number;
    limit: number;
    payrollCycleId?: string;
    employeeId?: string;
    status?: string;
  }): Promise<{ runs: PayrollRunFull[]; total: number }> {
    const where: Prisma.PayrollRunWhereInput = {
      organizationId: params.organizationId,
      ...(params.payrollCycleId ? { payrollCycleId: params.payrollCycleId } : {}),
      ...(params.employeeId ? { employeeId: params.employeeId } : {}),
      ...(params.status ? { status: params.status } : {}),
    };

    const skip = (params.page - 1) * params.limit;

    const [runs, total] = await prisma.$transaction([
      prisma.payrollRun.findMany({
        where,
        include: runInclude,
        orderBy: { createdAt: 'desc' },
        skip,
        take: params.limit,
      }),
      prisma.payrollRun.count({ where }),
    ]);

    return { runs, total };
  }

  public async commitPayrollProcessing(data: {
    cycleId: string;
    organizationId: string;
    runs: {
      employeeId: string;
      attendanceDays: number;
      leaveDays: number;
      paidDays: number;
      lwpDays: number;
      grossSalary: number;
      totalAllowances: number;
      totalBonuses: number;
      totalDeductions: number;
      netSalary: number;
      reimbursementsToPay: string[];
      loansToDeduct: { loanId: string; recoveryAmount: number; newRemaining: number }[];
    }[];
    month: number;
    year: number;
  }): Promise<PayrollRunFull[]> {
    return prisma.$transaction(async (tx) => {
      // Clean previous non-locked runs for this cycle if re-running
      await tx.payrollRun.deleteMany({
        where: {
          payrollCycleId: data.cycleId,
          organizationId: data.organizationId,
        },
      });

      const createdRuns: PayrollRunFull[] = [];

      for (const runData of data.runs) {
        const createdRun = await tx.payrollRun.create({
          data: {
            organizationId: data.organizationId,
            payrollCycleId: data.cycleId,
            employeeId: runData.employeeId,
            attendanceDays: runData.attendanceDays,
            leaveDays: runData.leaveDays,
            paidDays: runData.paidDays,
            lwpDays: runData.lwpDays,
            grossSalary: runData.grossSalary,
            totalAllowances: runData.totalAllowances,
            totalBonuses: runData.totalBonuses,
            totalDeductions: runData.totalDeductions,
            netSalary: runData.netSalary,
            status: 'PROCESSED',
            processedAt: new Date(),
          },
          include: runInclude,
        });

        // Generate Payslip record
        await tx.payslip.create({
          data: {
            organizationId: data.organizationId,
            payrollRunId: createdRun.id,
            employeeId: runData.employeeId,
            month: data.month,
            year: data.year,
            pdfUrl: `/api/v1/payslips/${createdRun.id}/download`,
            generatedAt: new Date(),
          },
        });

        // Mark reimbursements as PAID
        if (runData.reimbursementsToPay.length > 0) {
          await tx.reimbursement.updateMany({
            where: {
              id: { in: runData.reimbursementsToPay },
              organizationId: data.organizationId,
            },
            data: {
              status: 'PAID',
            },
          });
        }

        // Deduct loans & mark COMPLETED if remaining is 0
        for (const loanInfo of runData.loansToDeduct) {
          await tx.employeeLoan.update({
            where: { id: loanInfo.loanId },
            data: {
              remainingAmount: loanInfo.newRemaining,
              status: loanInfo.newRemaining <= 0 ? 'COMPLETED' : 'ACTIVE',
            },
          });
        }

        createdRuns.push(createdRun);
      }

      // Mark Cycle as COMPLETED
      await tx.payrollCycle.update({
        where: { id: data.cycleId },
        data: {
          status: 'COMPLETED',
          processedAt: new Date(),
        },
      });

      return createdRuns;
    });
  }

  public async lockCycleAndRuns(
    cycleId: string,
    organizationId: string
  ): Promise<PayrollCycle> {
    return prisma.$transaction(async (tx) => {
      await tx.payrollRun.updateMany({
        where: {
          payrollCycleId: cycleId,
          organizationId,
        },
        data: {
          status: 'LOCKED',
        },
      });

      return tx.payrollCycle.update({
        where: { id: cycleId },
        data: {
          status: 'LOCKED',
        },
      });
    });
  }
}

export const payrollRepository = new PayrollRepository();
