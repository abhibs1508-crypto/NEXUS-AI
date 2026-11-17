export type WorkingDay =
  | 'MONDAY'
  | 'TUESDAY'
  | 'WEDNESDAY'
  | 'THURSDAY'
  | 'FRIDAY'
  | 'SATURDAY'
  | 'SUNDAY';

export interface ShiftResponseDto {
  id: string;
  organizationId: string;
  name: string;
  description: string | null;
  startTime: string;
  endTime: string;
  graceMinutes: number;
  workingDays: string[];
  isDefault: boolean;
  isActive: boolean;
  counts?: {
    employees: number;
    attendanceLogs: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateShiftDto {
  name: string;
  description?: string;
  startTime: string;
  endTime: string;
  graceMinutes?: number;
  workingDays?: WorkingDay[];
  isDefault?: boolean;
  isActive?: boolean;
}

export interface UpdateShiftDto {
  name?: string;
  description?: string | null;
  startTime?: string;
  endTime?: string;
  graceMinutes?: number;
  workingDays?: WorkingDay[];
  isDefault?: boolean;
  isActive?: boolean;
}

export interface ListShiftsQueryDto {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
  isDefault?: boolean;
  sortBy?: 'name' | 'startTime' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedShiftsResponseDto {
  items: ShiftResponseDto[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ShiftUtilizationItemDto {
  shiftId: string;
  shiftName: string;
  startTime: string;
  endTime: string;
  isDefault: boolean;
  isActive: boolean;
  assignedEmployeesCount: number;
  totalAttendanceRecords: number;
  averageWorkMinutes: number;
  averageLateMinutes: number;
  totalOvertimeMinutes: number;
}

export interface ShiftUtilizationReportDto {
  organizationId: string;
  generatedAt: Date;
  shifts: ShiftUtilizationItemDto[];
}
