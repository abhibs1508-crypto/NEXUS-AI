export interface PayrollAuditBreakdownDto {
  attendanceUsed: {
    totalCalendarDays: number;
    totalWorkingDays: number;
    presentDays: number;
    lateDays: number;
    halfDays: number;
    absentDays: number;
    paidLeaveDays: number;
    unpaidLeaveDays: number;
    holidayDays: number;
    weekOffDays: number;
    attendanceDays: number;
    paidDays: number;
    lwpDays: number;
  };
  leaveUsed: {
    totalLeaveRequests: number;
    approvedLeaveDays: number;
    unpaidLeaveDays: number;
  };
  formulaUsed: {
    formula: string;
    monthlyGross: number;
    paidDaysRatio: string;
    earnedSalary: number;
    totalBonuses: number;
    totalAllowances: number;
    totalReimbursements: number;
    statutoryDeductions: number;
    loanRecovery: number;
    netSalaryFormula: string;
  };
  deductionsUsed: {
    name: string;
    code: string;
    amount: number;
  }[];
  finalSalary: {
    grossSalary: number;
    totalEarnings: number;
    totalDeductions: number;
    netSalary: number;
  };
}

export interface PayrollRunItemDto {
  id: string;
  payrollCycleId: string;
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  departmentName?: string;
  designationTitle?: string;
  attendanceDays: number;
  leaveDays: number;
  paidDays: number;
  lwpDays: number;
  grossSalary: number;
  totalAllowances: number;
  totalBonuses: number;
  totalDeductions: number;
  netSalary: number;
  status: string;
  processedAt: Date;
  payslipId?: string;
  auditBreakdown?: PayrollAuditBreakdownDto;
}

export interface PayrollPreviewResponseDto {
  payrollCycleId: string;
  cycleName: string;
  month: number;
  year: number;
  startDate: Date;
  endDate: Date;
  isDryRun: true;
  summary: {
    totalEmployees: number;
    totalGrossPayroll: number;
    totalNetPayroll: number;
    totalDeductions: number;
    totalBonuses: number;
    totalReimbursements: number;
    totalLoanRecovery: number;
  };
  runs: PayrollRunItemDto[];
}

export interface PayrollProcessResponseDto {
  payrollCycleId: string;
  cycleName: string;
  month: number;
  year: number;
  isDryRun: false;
  status: string;
  processedAt: Date;
  summary: {
    totalEmployeesProcessed: number;
    totalGrossPayroll: number;
    totalNetPayroll: number;
    totalDeductions: number;
    totalBonuses: number;
    totalReimbursementsPaid: number;
    totalLoanDeductions: number;
    payslipsGenerated: number;
  };
  runs: PayrollRunItemDto[];
}

export interface ListPayrollRunsQueryDto {
  page?: number;
  limit?: number;
  payrollCycleId?: string;
  employeeId?: string;
  status?: string;
}

export interface PaginatedPayrollRunsResponseDto {
  items: PayrollRunItemDto[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
