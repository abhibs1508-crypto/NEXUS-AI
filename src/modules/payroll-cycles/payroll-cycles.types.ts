export const PayrollCycleStatus = {
  DRAFT: 'DRAFT',
  PROCESSING: 'PROCESSING',
  COMPLETED: 'COMPLETED',
  LOCKED: 'LOCKED',
} as const;

export type PayrollCycleStatusValue =
  (typeof PayrollCycleStatus)[keyof typeof PayrollCycleStatus];

export interface PayrollCycleResponseDto {
  id: string;
  organizationId: string;
  name: string;
  month: number;
  year: number;
  startDate: Date;
  endDate: Date;
  status: PayrollCycleStatusValue | string;
  processedAt: Date | null;
  counts: {
    payrollRuns: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface CreatePayrollCycleDto {
  name: string;
  month: number;
  year: number;
  startDate: string;
  endDate: string;
}

export interface UpdatePayrollCycleDto {
  name?: string;
  startDate?: string;
  endDate?: string;
  status?: PayrollCycleStatusValue;
}

export interface ListPayrollCyclesQueryDto {
  page?: number;
  limit?: number;
  year?: number;
  status?: PayrollCycleStatusValue;
}

export interface PaginatedPayrollCyclesResponseDto {
  items: PayrollCycleResponseDto[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
