export const LoanStatus = {
  ACTIVE: 'ACTIVE',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const;

export type LoanStatusValue = (typeof LoanStatus)[keyof typeof LoanStatus];

export interface EmployeeLoanResponseDto {
  id: string;
  organizationId: string;
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  departmentName?: string;
  title: string;
  principalAmount: number;
  interestPercentage: number;
  monthlyDeduction: number;
  remainingAmount: number;
  startDate: Date;
  endDate: Date | null;
  status: LoanStatusValue | string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateEmployeeLoanDto {
  employeeId: string;
  title: string;
  principalAmount: number;
  interestPercentage?: number;
  monthlyDeduction: number;
  startDate: string;
  endDate?: string | null;
}

export interface UpdateEmployeeLoanDto {
  title?: string;
  monthlyDeduction?: number;
  remainingAmount?: number;
  status?: LoanStatusValue;
  endDate?: string | null;
}

export interface ListEmployeeLoansQueryDto {
  page?: number;
  limit?: number;
  employeeId?: string;
  status?: LoanStatusValue;
}

export interface PaginatedEmployeeLoansResponseDto {
  items: EmployeeLoanResponseDto[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
