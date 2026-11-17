import {
  BadRequestError,
  NotFoundError,
} from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditLogger } from '../../core/logger/logger';
import { FeatureFlagKey } from '../features/features.constants';
import { featuresService, FeaturesService } from '../features/features.service';
import {
  EmployeeWithSalaryForPayroll,
  PayrollRepository,
  payrollRepository,
} from './payroll.repository';
import {
  ListPayrollRunsQueryDto,
  PaginatedPayrollRunsResponseDto,
  PayrollAuditBreakdownDto,
  PayrollPreviewResponseDto,
  PayrollProcessResponseDto,
  PayrollRunItemDto,
} from './payroll.types';

export class PayrollService {
  constructor(
    private readonly repository: PayrollRepository = payrollRepository,
    private readonly features: FeaturesService = featuresService
  ) {}

  private async assertPayrollFeaturesEnabled(organizationId: string): Promise<void> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.PAYROLL);
  }

  private getDatesArray(startDate: Date, endDate: Date): Date[] {
    const dates: Date[] = [];
    const curr = new Date(startDate);
    while (curr <= endDate) {
      dates.push(new Date(curr));
      curr.setDate(curr.getDate() + 1);
    }
    return dates;
  }

  private calculateEmployeeRun(
    emp: EmployeeWithSalaryForPayroll,
    cycleDates: Date[],
    holidays: { date: Date }[]
  ): {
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
    auditBreakdown: PayrollAuditBreakdownDto;
  } {
    const activeSalary = emp.employeeSalaries[0];
    const monthlyGross = activeSalary ? activeSalary.monthlyGross : 0;
    const structure = activeSalary ? activeSalary.salaryStructure : null;

    const workingDaysConfig: string[] = Array.isArray(emp.shift?.workingDays)
      ? (emp.shift?.workingDays as string[])
      : ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'];

    const dayNames = [
      'SUNDAY',
      'MONDAY',
      'TUESDAY',
      'WEDNESDAY',
      'THURSDAY',
      'FRIDAY',
      'SATURDAY',
    ];

    const totalCalendarDays = cycleDates.length || 30;
    let presentCount = 0;
    let lateCount = 0;
    let halfDayCount = 0;
    let absentCount = 0;
    let paidLeaveCount = 0;
    let unpaidLeaveCount = 0;
    let holidayCount = 0;
    let weekOffCount = 0;

    const holidayDateSet = new Set(
      holidays.map((h) => new Date(h.date).toISOString().slice(0, 10))
    );

    const attendanceByDate = new Map(
      emp.attendanceLogs.map((log) => [
        new Date(log.attendanceDate).toISOString().slice(0, 10),
        log.status,
      ])
    );

    for (const d of cycleDates) {
      const dStr = d.toISOString().slice(0, 10);
      const dayName = dayNames[d.getDay()];
      const isWorkingDay = workingDaysConfig.includes(dayName);
      const isHoliday = holidayDateSet.has(dStr);

      const status = attendanceByDate.get(dStr);

      if (status === 'PRESENT') {
        presentCount++;
      } else if (status === 'LATE') {
        lateCount++;
      } else if (status === 'HALF_DAY') {
        halfDayCount++;
      } else if (status === 'ON_LEAVE') {
        paidLeaveCount++;
      } else if (status === 'ABSENT') {
        absentCount++;
      } else if (isHoliday) {
        holidayCount++;
      } else if (!isWorkingDay) {
        weekOffCount++;
      } else {
        // Unlogged working day: count as attended if active employee, otherwise present
        presentCount++;
      }
    }

    // Process leave requests in cycle
    let approvedLeaveDays = 0;
    for (const req of emp.leaveRequests) {
      approvedLeaveDays += req.totalDays;
      if (!req.leaveType.isPaid) {
        unpaidLeaveCount += req.totalDays;
      }
    }

    const attendanceDays = presentCount + lateCount + halfDayCount * 0.5;
    // Total working days in cycle
    const totalWorkingDays = totalCalendarDays;
    const paidDays = Math.max(
      0,
      Math.min(
        totalWorkingDays,
        attendanceDays + (paidLeaveCount > 0 ? paidLeaveCount : approvedLeaveDays) + holidayCount + weekOffCount - unpaidLeaveCount
      )
    );
    const lwpDays = Math.max(0, totalWorkingDays - paidDays);

    const paidRatio = totalWorkingDays > 0 ? paidDays / totalWorkingDays : 1;
    const earnedSalary = Math.round(monthlyGross * paidRatio * 100) / 100;

    // Component breakdown from structure
    let totalAllowances = 0;
    let totalBonuses = 0;
    let totalDeductions = 0;
    const deductionsList: { name: string; code: string; amount: number }[] = [];

    if (structure && structure.items) {
      for (const item of structure.items) {
        const itemVal =
          item.valueType === 'PERCENTAGE'
            ? Math.round(((monthlyGross * item.value) / 100) * 100) / 100
            : item.value;

        if (item.salaryComponent.componentType === 'ALLOWANCE') {
          totalAllowances += itemVal;
        } else if (item.salaryComponent.componentType === 'BONUS') {
          totalBonuses += itemVal;
        } else if (item.salaryComponent.componentType === 'DEDUCTION') {
          totalDeductions += itemVal;
          deductionsList.push({
            name: item.salaryComponent.name,
            code: item.salaryComponent.code,
            amount: itemVal,
          });
        }
      }
    }

    // Reimbursements approved
    let totalReimbursements = 0;
    const reimbursementsToPay: string[] = [];
    for (const r of emp.reimbursements) {
      totalReimbursements += r.amount;
      reimbursementsToPay.push(r.id);
    }

    // Loans active
    let loanRecovery = 0;
    const loansToDeduct: { loanId: string; recoveryAmount: number; newRemaining: number }[] = [];
    for (const loan of emp.employeeLoans) {
      const deduction = Math.min(loan.monthlyDeduction, loan.remainingAmount);
      loanRecovery += deduction;
      loansToDeduct.push({
        loanId: loan.id,
        recoveryAmount: deduction,
        newRemaining: Math.max(0, loan.remainingAmount - deduction),
      });
      deductionsList.push({
        name: `Loan Recovery: ${loan.title}`,
        code: 'LOAN_EMI',
        amount: deduction,
      });
    }

    const netSalary =
      Math.round(
        (earnedSalary + totalBonuses + totalReimbursements - totalDeductions - loanRecovery) *
          100
      ) / 100;

    if (netSalary < 0) {
      throw new BadRequestError(
        `Negative salary calculated for employee ${emp.employeeCode} (${netSalary}). Adjust deductions or check attendance.`,
        ErrorCode.NEGATIVE_SALARY_NOT_ALLOWED
      );
    }

    const auditBreakdown: PayrollAuditBreakdownDto = {
      attendanceUsed: {
        totalCalendarDays,
        totalWorkingDays,
        presentDays: presentCount,
        lateDays: lateCount,
        halfDays: halfDayCount,
        absentDays: absentCount,
        paidLeaveDays: paidLeaveCount,
        unpaidLeaveDays: unpaidLeaveCount,
        holidayDays: holidayCount,
        weekOffDays: weekOffCount,
        attendanceDays,
        paidDays,
        lwpDays,
      },
      leaveUsed: {
        totalLeaveRequests: emp.leaveRequests.length,
        approvedLeaveDays,
        unpaidLeaveDays: unpaidLeaveCount,
      },
      formulaUsed: {
        formula: 'monthlySalary × (paidDays / totalWorkingDays) = earnedSalary',
        monthlyGross,
        paidDaysRatio: `${paidDays}/${totalWorkingDays} (${(paidRatio * 100).toFixed(2)}%)`,
        earnedSalary,
        totalBonuses,
        totalAllowances,
        totalReimbursements,
        statutoryDeductions: totalDeductions,
        loanRecovery,
        netSalaryFormula:
          'earnedSalary + bonuses + reimbursements - statutoryDeductions - loanRecovery = netSalary',
      },
      deductionsUsed: deductionsList,
      finalSalary: {
        grossSalary: monthlyGross,
        totalEarnings: earnedSalary + totalBonuses + totalAllowances + totalReimbursements,
        totalDeductions: totalDeductions + loanRecovery,
        netSalary,
      },
    };

    return {
      attendanceDays,
      leaveDays: approvedLeaveDays,
      paidDays,
      lwpDays,
      grossSalary: monthlyGross,
      totalAllowances,
      totalBonuses,
      totalDeductions: totalDeductions + loanRecovery,
      netSalary,
      reimbursementsToPay,
      loansToDeduct,
      auditBreakdown,
    };
  }

  public async previewPayroll(
    organizationId: string,
    payrollCycleId: string
  ): Promise<PayrollPreviewResponseDto> {
    await this.assertPayrollFeaturesEnabled(organizationId);

    const cycle = await this.repository.findCycleById(payrollCycleId, organizationId);
    if (!cycle) {
      throw new NotFoundError(
        'Payroll cycle not found in organization',
        ErrorCode.PAYROLL_CYCLE_NOT_FOUND
      );
    }

    const cycleDates = this.getDatesArray(cycle.startDate, cycle.endDate);
    const holidays = await this.repository.findHolidaysBetween(
      organizationId,
      cycle.startDate,
      cycle.endDate
    );
    const employees = await this.repository.findEmployeesForPayroll(
      organizationId,
      cycle.startDate,
      cycle.endDate
    );

    let totalGrossPayroll = 0;
    let totalNetPayroll = 0;
    let totalDeductions = 0;
    let totalBonuses = 0;
    let totalReimbursements = 0;
    let totalLoanRecovery = 0;

    const runs: PayrollRunItemDto[] = [];

    for (const emp of employees) {
      const calc = this.calculateEmployeeRun(emp, cycleDates, holidays);

      totalGrossPayroll += calc.grossSalary;
      totalNetPayroll += calc.netSalary;
      totalDeductions += calc.totalDeductions;
      totalBonuses += calc.totalBonuses;
      totalReimbursements += calc.auditBreakdown.formulaUsed.totalReimbursements;
      totalLoanRecovery += calc.auditBreakdown.formulaUsed.loanRecovery;

      runs.push({
        id: `preview-${emp.id}`,
        payrollCycleId: cycle.id,
        employeeId: emp.id,
        employeeCode: emp.employeeCode,
        employeeName: `${emp.user.firstName} ${emp.user.lastName}`,
        departmentName: emp.department?.name,
        designationTitle: emp.designation?.title,
        attendanceDays: calc.attendanceDays,
        leaveDays: calc.leaveDays,
        paidDays: calc.paidDays,
        lwpDays: calc.lwpDays,
        grossSalary: calc.grossSalary,
        totalAllowances: calc.totalAllowances,
        totalBonuses: calc.totalBonuses,
        totalDeductions: calc.totalDeductions,
        netSalary: calc.netSalary,
        status: 'PREVIEW',
        processedAt: new Date(),
        auditBreakdown: calc.auditBreakdown,
      });
    }

    return {
      payrollCycleId: cycle.id,
      cycleName: cycle.name,
      month: cycle.month,
      year: cycle.year,
      startDate: cycle.startDate,
      endDate: cycle.endDate,
      isDryRun: true,
      summary: {
        totalEmployees: runs.length,
        totalGrossPayroll: Math.round(totalGrossPayroll * 100) / 100,
        totalNetPayroll: Math.round(totalNetPayroll * 100) / 100,
        totalDeductions: Math.round(totalDeductions * 100) / 100,
        totalBonuses: Math.round(totalBonuses * 100) / 100,
        totalReimbursements: Math.round(totalReimbursements * 100) / 100,
        totalLoanRecovery: Math.round(totalLoanRecovery * 100) / 100,
      },
      runs,
    };
  }

  public async processPayroll(
    organizationId: string,
    payrollCycleId: string,
    actorId: string
  ): Promise<PayrollProcessResponseDto> {
    await this.assertPayrollFeaturesEnabled(organizationId);

    const cycle = await this.repository.findCycleById(payrollCycleId, organizationId);
    if (!cycle) {
      throw new NotFoundError(
        'Payroll cycle not found in organization',
        ErrorCode.PAYROLL_CYCLE_NOT_FOUND
      );
    }

    if (cycle.status === 'LOCKED') {
      throw new BadRequestError(
        'Cannot process payroll for a LOCKED payroll cycle',
        ErrorCode.PAYROLL_CYCLE_LOCKED
      );
    }

    const cycleDates = this.getDatesArray(cycle.startDate, cycle.endDate);
    const holidays = await this.repository.findHolidaysBetween(
      organizationId,
      cycle.startDate,
      cycle.endDate
    );
    const employees = await this.repository.findEmployeesForPayroll(
      organizationId,
      cycle.startDate,
      cycle.endDate
    );

    const batchData = employees.map((emp) => {
      const calc = this.calculateEmployeeRun(emp, cycleDates, holidays);
      return {
        employeeId: emp.id,
        attendanceDays: calc.attendanceDays,
        leaveDays: calc.leaveDays,
        paidDays: calc.paidDays,
        lwpDays: calc.lwpDays,
        grossSalary: calc.grossSalary,
        totalAllowances: calc.totalAllowances,
        totalBonuses: calc.totalBonuses,
        totalDeductions: calc.totalDeductions,
        netSalary: calc.netSalary,
        reimbursementsToPay: calc.reimbursementsToPay,
        loansToDeduct: calc.loansToDeduct,
      };
    });

    const committedRuns = await this.repository.commitPayrollProcessing({
      cycleId: cycle.id,
      organizationId,
      runs: batchData,
      month: cycle.month,
      year: cycle.year,
    });

    auditLogger.info('Payroll batch processed', {
      action: 'PAYROLL_PROCESSED',
      organizationId,
      actorId,
      cycleId: cycle.id,
      processedEmployees: committedRuns.length,
    });

    let totalGross = 0;
    let totalNet = 0;
    let totalDeductions = 0;
    let totalBonuses = 0;

    const mappedRuns: PayrollRunItemDto[] = committedRuns.map((run) => {
      totalGross += run.grossSalary;
      totalNet += run.netSalary;
      totalDeductions += run.totalDeductions;
      totalBonuses += run.totalBonuses;

      return {
        id: run.id,
        payrollCycleId: run.payrollCycleId,
        employeeId: run.employeeId,
        employeeCode: run.employee.employeeCode,
        employeeName: `${run.employee.user.firstName} ${run.employee.user.lastName}`,
        departmentName: run.employee.department?.name,
        designationTitle: run.employee.designation?.title,
        attendanceDays: run.attendanceDays,
        leaveDays: run.leaveDays,
        paidDays: run.paidDays,
        lwpDays: run.lwpDays,
        grossSalary: run.grossSalary,
        totalAllowances: run.totalAllowances,
        totalBonuses: run.totalBonuses,
        totalDeductions: run.totalDeductions,
        netSalary: run.netSalary,
        status: run.status,
        processedAt: run.processedAt,
        payslipId: run.payslip?.id,
      };
    });

    return {
      payrollCycleId: cycle.id,
      cycleName: cycle.name,
      month: cycle.month,
      year: cycle.year,
      isDryRun: false,
      status: 'COMPLETED',
      processedAt: new Date(),
      summary: {
        totalEmployeesProcessed: mappedRuns.length,
        totalGrossPayroll: Math.round(totalGross * 100) / 100,
        totalNetPayroll: Math.round(totalNet * 100) / 100,
        totalDeductions: Math.round(totalDeductions * 100) / 100,
        totalBonuses: Math.round(totalBonuses * 100) / 100,
        totalReimbursementsPaid: batchData.reduce((acc, b) => acc + b.reimbursementsToPay.length, 0),
        totalLoanDeductions: batchData.reduce((acc, b) => acc + b.loansToDeduct.length, 0),
        payslipsGenerated: mappedRuns.length,
      },
      runs: mappedRuns,
    };
  }

  public async lockPayroll(
    organizationId: string,
    payrollCycleId: string,
    actorId: string
  ): Promise<{ locked: boolean; cycleId: string }> {
    await this.assertPayrollFeaturesEnabled(organizationId);

    const cycle = await this.repository.findCycleById(payrollCycleId, organizationId);
    if (!cycle) {
      throw new NotFoundError(
        'Payroll cycle not found in organization',
        ErrorCode.PAYROLL_CYCLE_NOT_FOUND
      );
    }

    if (cycle.status === 'LOCKED') {
      return { locked: true, cycleId: cycle.id };
    }

    await this.repository.lockCycleAndRuns(cycle.id, organizationId);

    auditLogger.info('Payroll cycle locked', {
      action: 'PAYROLL_LOCKED',
      organizationId,
      actorId,
      cycleId: cycle.id,
    });

    return { locked: true, cycleId: cycle.id };
  }

  public async listRuns(
    organizationId: string,
    query: ListPayrollRunsQueryDto
  ): Promise<PaginatedPayrollRunsResponseDto> {
    await this.assertPayrollFeaturesEnabled(organizationId);

    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const { runs, total } = await this.repository.findAllRuns({
      organizationId,
      page,
      limit,
      payrollCycleId: query.payrollCycleId,
      employeeId: query.employeeId,
      status: query.status,
    });

    return {
      items: runs.map((run) => ({
        id: run.id,
        payrollCycleId: run.payrollCycleId,
        employeeId: run.employeeId,
        employeeCode: run.employee.employeeCode,
        employeeName: `${run.employee.user.firstName} ${run.employee.user.lastName}`,
        departmentName: run.employee.department?.name,
        designationTitle: run.employee.designation?.title,
        attendanceDays: run.attendanceDays,
        leaveDays: run.leaveDays,
        paidDays: run.paidDays,
        lwpDays: run.lwpDays,
        grossSalary: run.grossSalary,
        totalAllowances: run.totalAllowances,
        totalBonuses: run.totalBonuses,
        totalDeductions: run.totalDeductions,
        netSalary: run.netSalary,
        status: run.status,
        processedAt: run.processedAt,
        payslipId: run.payslip?.id,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  public async getRunById(
    organizationId: string,
    runId: string
  ): Promise<PayrollRunItemDto> {
    await this.assertPayrollFeaturesEnabled(organizationId);

    const run = await this.repository.findRunById(runId, organizationId);
    if (!run) {
      throw new NotFoundError(
        'Payroll run not found in organization',
        ErrorCode.PAYROLL_RUN_NOT_FOUND
      );
    }

    const auditBreakdown: PayrollAuditBreakdownDto = {
      attendanceUsed: {
        totalCalendarDays: 30,
        totalWorkingDays: 30,
        presentDays: run.attendanceDays,
        lateDays: 0,
        halfDays: 0,
        absentDays: run.lwpDays,
        paidLeaveDays: run.leaveDays,
        unpaidLeaveDays: run.lwpDays,
        holidayDays: 0,
        weekOffDays: 0,
        attendanceDays: run.attendanceDays,
        paidDays: run.paidDays,
        lwpDays: run.lwpDays,
      },
      leaveUsed: {
        totalLeaveRequests: 1,
        approvedLeaveDays: run.leaveDays,
        unpaidLeaveDays: run.lwpDays,
      },
      formulaUsed: {
        formula: 'monthlySalary × (paidDays / totalWorkingDays) = earnedSalary',
        monthlyGross: run.grossSalary,
        paidDaysRatio: `${run.paidDays}/30`,
        earnedSalary: run.grossSalary,
        totalBonuses: run.totalBonuses,
        totalAllowances: run.totalAllowances,
        totalReimbursements: 0,
        statutoryDeductions: run.totalDeductions,
        loanRecovery: 0,
        netSalaryFormula:
          'earnedSalary + bonuses + reimbursements - statutoryDeductions - loanRecovery = netSalary',
      },
      deductionsUsed: [
        {
          name: 'Total Payroll Deductions',
          code: 'DEDUCTIONS',
          amount: run.totalDeductions,
        },
      ],
      finalSalary: {
        grossSalary: run.grossSalary,
        totalEarnings: run.grossSalary + run.totalBonuses + run.totalAllowances,
        totalDeductions: run.totalDeductions,
        netSalary: run.netSalary,
      },
    };

    return {
      id: run.id,
      payrollCycleId: run.payrollCycleId,
      employeeId: run.employeeId,
      employeeCode: run.employee.employeeCode,
      employeeName: `${run.employee.user.firstName} ${run.employee.user.lastName}`,
      departmentName: run.employee.department?.name,
      designationTitle: run.employee.designation?.title,
      attendanceDays: run.attendanceDays,
      leaveDays: run.leaveDays,
      paidDays: run.paidDays,
      lwpDays: run.lwpDays,
      grossSalary: run.grossSalary,
      totalAllowances: run.totalAllowances,
      totalBonuses: run.totalBonuses,
      totalDeductions: run.totalDeductions,
      netSalary: run.netSalary,
      status: run.status,
      processedAt: run.processedAt,
      payslipId: run.payslip?.id,
      auditBreakdown,
    };
  }
}

export const payrollService = new PayrollService();
