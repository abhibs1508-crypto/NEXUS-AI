export const ReimbursementStatus = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  PAID: 'PAID',
} as const;

export type ReimbursementStatusValue =
  (typeof ReimbursementStatus)[keyof typeof ReimbursementStatus];

export interface ReimbursementResponseDto {
  id: string;
  organizationId: string;
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  departmentName?: string;
  title: string;
  category: string;
  amount: number;
  receiptUrl: string | null;
  reason: string | null;
  status: ReimbursementStatusValue | string;
  approvedById: string | null;
  reviewComment: string | null;
  reviewedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateReimbursementDto {
  employeeId?: string; // Optional if submitted by authenticated employee
  title: string;
  category: string;
  amount: number;
  receiptUrl?: string | null;
  reason?: string | null;
}

export interface ReviewReimbursementDto {
  reviewComment?: string | null;
}

export interface ListReimbursementsQueryDto {
  page?: number;
  limit?: number;
  employeeId?: string;
  status?: ReimbursementStatusValue;
  category?: string;
}

export interface PaginatedReimbursementsResponseDto {
  items: ReimbursementResponseDto[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
