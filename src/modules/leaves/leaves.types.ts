export type LeaveRequestStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'CANCELLED';

export interface LeaveTypeResponseDto {
  id: string;
  organizationId: string;
  name: string;
  code: string;
  description: string | null;
  annualQuota: number;
  isPaid: boolean;
  carryForwardAllowed: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateLeaveTypeDto {
  name: string;
  code: string;
  description?: string;
  annualQuota?: number;
  isPaid?: boolean;
  carryForwardAllowed?: boolean;
  isActive?: boolean;
}

export interface UpdateLeaveTypeDto {
  name?: string;
  code?: string;
  description?: string | null;
  annualQuota?: number;
  isPaid?: boolean;
  carryForwardAllowed?: boolean;
  isActive?: boolean;
}

export interface LeaveBalanceResponseDto {
  id: string;
  organizationId: string;
  employeeId: string;
  leaveTypeId: string;
  year: number;
  allocatedDays: number;
  usedDays: number;
  pendingDays: number;
  availableDays: number;
  leaveType?: {
    id: string;
    name: string;
    code: string;
    isPaid: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface AllocateLeaveBalanceDto {
  employeeId: string;
  leaveTypeId: string;
  year?: number;
  allocatedDays: number;
}

export interface LeaveBalanceSummaryResponseDto {
  employeeId: string;
  year: number;
  totalAllocatedDays: number;
  totalUsedDays: number;
  totalPendingDays: number;
  totalAvailableDays: number;
  balances: LeaveBalanceResponseDto[];
}

export interface LeaveRequestResponseDto {
  id: string;
  organizationId: string;
  employeeId: string;
  leaveTypeId: string;
  managerId: string | null;
  startDate: Date;
  endDate: Date;
  totalDays: number;
  reason: string;
  status: string;
  approvedById: string | null;
  reviewComment: string | null;
  reviewedAt: Date | null;
  employee?: {
    id: string;
    employeeCode: string;
    firstName: string;
    lastName: string;
  };
  leaveType?: {
    id: string;
    name: string;
    code: string;
  };
  manager?: {
    id: string;
    employeeCode: string;
    firstName: string;
    lastName: string;
  } | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateLeaveRequestDto {
  employeeId?: string;
  leaveTypeId: string;
  startDate: string | Date;
  endDate: string | Date;
  totalDays?: number;
  reason: string;
}

export interface ReviewLeaveRequestDto {
  reviewComment?: string;
}

export interface ListLeaveRequestsQueryDto {
  page?: number;
  limit?: number;
  employeeId?: string;
  managerId?: string;
  leaveTypeId?: string;
  status?: LeaveRequestStatus;
  startDate?: string;
  endDate?: string;
  sortBy?: 'startDate' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedLeaveRequestsResponseDto {
  items: LeaveRequestResponseDto[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface LeaveCalendarEntryDto {
  leaveRequestId: string;
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  leaveTypeCode: string;
  leaveTypeName: string;
  startDate: Date;
  endDate: Date;
  totalDays: number;
  status: string;
}

export interface LeaveCalendarResponseDto {
  organizationId: string;
  startDate: string;
  endDate: string;
  totalEntries: number;
  entries: LeaveCalendarEntryDto[];
}
