export type AttendanceStatus =
  | 'PRESENT'
  | 'LATE'
  | 'HALF_DAY'
  | 'ABSENT'
  | 'ON_LEAVE'
  | 'HOLIDAY'
  | 'WEEK_OFF';

export interface AttendanceLogResponseDto {
  id: string;
  organizationId: string;
  employeeId: string;
  shiftId: string | null;
  attendanceDate: Date;
  checkInAt: Date | null;
  checkOutAt: Date | null;
  workMinutes: number;
  overtimeMinutes: number;
  lateMinutes: number;
  status: string;
  ipAddress: string | null;
  notes: string | null;
  regularized: boolean;
  regularizedBy: string | null;
  regularizedAt: Date | null;
  employee?: {
    id: string;
    employeeCode: string;
    firstName: string;
    lastName: string;
  };
  shift?: {
    id: string;
    name: string;
    startTime: string;
    endTime: string;
  } | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CheckInDto {
  employeeId?: string;
  notes?: string;
  checkInAt?: string | Date;
}

export interface CheckOutDto {
  employeeId?: string;
  notes?: string;
  checkOutAt?: string | Date;
}

export interface RegularizeAttendanceDto {
  checkInAt: string | Date;
  checkOutAt: string | Date;
  status?: AttendanceStatus;
  notes: string;
}

export interface ListAttendanceQueryDto {
  page?: number;
  limit?: number;
  employeeId?: string;
  shiftId?: string;
  status?: AttendanceStatus;
  startDate?: string;
  endDate?: string;
  sortBy?: 'attendanceDate' | 'workMinutes' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedAttendanceResponseDto {
  items: AttendanceLogResponseDto[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface AttendanceTimelineDayDto {
  date: string;
  dayOfWeek: string;
  status: AttendanceStatus;
  isHoliday: boolean;
  holidayName: string | null;
  isWeekOff: boolean;
  checkInAt: Date | null;
  checkOutAt: Date | null;
  workMinutes: number;
  overtimeMinutes: number;
  lateMinutes: number;
  regularized: boolean;
  notes: string | null;
}

export interface EmployeeAttendanceTimelineResponseDto {
  employeeId: string;
  employeeCode: string;
  startDate: string;
  endDate: string;
  summary: {
    totalDays: number;
    presentDays: number;
    lateDays: number;
    halfDays: number;
    absentDays: number;
    onLeaveDays: number;
    holidays: number;
    weekOffs: number;
    totalWorkMinutes: number;
    totalOvertimeMinutes: number;
    totalLateMinutes: number;
  };
  timeline: AttendanceTimelineDayDto[];
}
