export interface PayslipItemResponseDto {
  id: string;
  organizationId: string;
  payrollRunId: string;
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  departmentName?: string;
  designationTitle?: string;
  month: number;
  year: number;
  period: string;
  grossSalary: number;
  totalAllowances: number;
  totalBonuses: number;
  totalDeductions: number;
  netSalary: number;
  pdfUrl: string;
  generatedAt: Date;
  createdAt: Date;
}

export interface PayslipDownloadDataDto {
  payslipId: string;
  organizationName: string;
  organizationSlug: string;
  employeeCode: string;
  employeeName: string;
  departmentName: string;
  designationTitle: string;
  month: number;
  year: number;
  period: string;
  attendanceDays: number;
  paidDays: number;
  lwpDays: number;
  grossSalary: number;
  totalAllowances: number;
  totalBonuses: number;
  totalDeductions: number;
  netSalary: number;
  netSalaryWords: string;
  downloadUrl: string;
  generatedAt: Date;
}

export interface ListPayslipsQueryDto {
  page?: number;
  limit?: number;
  year?: number;
  month?: number;
}

export interface PaginatedPayslipsResponseDto {
  items: PayslipItemResponseDto[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

