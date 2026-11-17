import { prisma } from '../../config/database';
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
} from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditLogger } from '../../core/logger/logger';
import {
  EmployeesRepository,
  employeesRepository,
} from '../employees/employees.repository';
import { FeatureFlagKey } from '../features/features.constants';
import { featuresService, FeaturesService } from '../features/features.service';
import {
  HolidaysRepository,
  holidaysRepository,
} from '../holidays/holidays.repository';
import {
  SettingsService,
  settingsService,
} from '../settings/settings.service';
import {
  ShiftsRepository,
  shiftsRepository,
  ShiftWithCounts,
} from '../shifts/shifts.repository';
import {
  AttendanceLogWithRelations,
  AttendanceRepository,
  attendanceRepository,
} from './attendance.repository';
import {
  AttendanceLogResponseDto,
  AttendanceStatus,
  AttendanceTimelineDayDto,
  CheckInDto,
  CheckOutDto,
  EmployeeAttendanceTimelineResponseDto,
  ListAttendanceQueryDto,
  PaginatedAttendanceResponseDto,
  RegularizeAttendanceDto,
} from './attendance.types';

const DAY_NAMES = [
  'SUNDAY',
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
];

export class AttendanceService {
  constructor(
    private readonly repository: AttendanceRepository = attendanceRepository,
    private readonly employeesRepo: EmployeesRepository = employeesRepository,
    private readonly shiftsRepo: ShiftsRepository = shiftsRepository,
    private readonly holidaysRepo: HolidaysRepository = holidaysRepository,
    private readonly settings: SettingsService = settingsService,
    private readonly features: FeaturesService = featuresService
  ) {}

  private mapAttendanceResponse(
    log: AttendanceLogWithRelations
  ): AttendanceLogResponseDto {
    return {
      id: log.id,
      organizationId: log.organizationId,
      employeeId: log.employeeId,
      shiftId: log.shiftId,
      attendanceDate: log.attendanceDate,
      checkInAt: log.checkInAt,
      checkOutAt: log.checkOutAt,
      workMinutes: log.workMinutes,
      overtimeMinutes: log.overtimeMinutes,
      lateMinutes: log.lateMinutes,
      status: log.status,
      ipAddress: log.ipAddress,
      notes: log.notes,
      regularized: log.regularized,
      regularizedBy: log.regularizedBy,
      regularizedAt: log.regularizedAt,
      employee: {
        id: log.employee.id,
        employeeCode: log.employee.employeeCode,
        firstName: log.employee.user.firstName,
        lastName: log.employee.user.lastName,
      },
      shift: log.shift,
      createdAt: log.createdAt,
      updatedAt: log.updatedAt,
    };
  }

  /**
   * Rule 3: Calculate attendance date (YYYY-MM-DD at UTC midnight) and local minutes from midnight
   * using OrganizationSetting.timezone
   */
  public getLocalDateAndMinutes(
    timestamp: Date,
    timezone: string
  ): { dateStr: string; attendanceDate: Date; minutesFromMidnight: number } {
    let validTimezone = timezone || 'UTC';
    try {
      Intl.DateTimeFormat(undefined, { timeZone: validTimezone });
    } catch {
      validTimezone = 'UTC';
    }

    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: validTimezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(timestamp);

    const partMap: Record<string, string> = {};
    for (const part of parts) {
      partMap[part.type] = part.value;
    }

    const year = partMap.year ?? String(timestamp.getUTCFullYear());
    const month = partMap.month ?? String(timestamp.getUTCMonth() + 1).padStart(2, '0');
    const day = partMap.day ?? String(timestamp.getUTCDate()).padStart(2, '0');
    const hourRaw = parseInt(partMap.hour ?? '0', 10);
    const hour = hourRaw === 24 ? 0 : hourRaw;
    const minute = parseInt(partMap.minute ?? '0', 10);

    const dateStr = `${year}-${month}-${day}`;
    const attendanceDate = new Date(`${dateStr}T00:00:00.000Z`);
    const minutesFromMidnight = hour * 60 + minute;

    return { dateStr, attendanceDate, minutesFromMidnight };
  }

  private parseTimeToMinutes(timeStr: string): number {
    const [hh, mm] = timeStr.split(':').map((v) => parseInt(v, 10));
    return (Number.isNaN(hh) ? 9 : hh) * 60 + (Number.isNaN(mm) ? 0 : mm);
  }

  private calculateShiftDurationMinutes(startTime: string, endTime: string): number {
    const startMins = this.parseTimeToMinutes(startTime);
    const endMins = this.parseTimeToMinutes(endTime);
    const diff = endMins > startMins ? endMins - startMins : 1440 - startMins + endMins;
    return diff > 0 ? diff : 480;
  }

  /**
   * Shift Assignment Logic:
   * Employee uses Assigned Shift; if none, Organization Default Shift.
   */
  private async resolveEmployeeShift(
    organizationId: string,
    employeeShiftId?: string | null
  ): Promise<ShiftWithCounts> {
    if (employeeShiftId) {
      const assigned = await this.shiftsRepo.findByIdAndOrganization(
        employeeShiftId,
        organizationId
      );
      if (assigned && assigned.isActive) {
        return assigned;
      }
    }

    const defaultShift = await this.shiftsRepo.findDefaultShift(organizationId);
    if (!defaultShift) {
      throw new BadRequestError(
        'No assigned shift or active organization default shift found',
        ErrorCode.SHIFT_NOT_FOUND
      );
    }

    return defaultShift;
  }

  private async resolveEmployee(
    organizationId: string,
    userId: string,
    explicitEmployeeId?: string
  ) {
    const emp = explicitEmployeeId
      ? await this.employeesRepo.findByIdAndOrganization(
          explicitEmployeeId,
          organizationId
        )
      : await this.employeesRepo.findByUserAndOrganization(userId, organizationId);

    if (!emp) {
      throw new NotFoundError(
        'Employee profile not found in organization',
        ErrorCode.EMPLOYEE_NOT_FOUND
      );
    }
    return emp;
  }

  /**
   * Rule 4, 6 & 7: Calculate Work Minutes, Auto Status, and Overtime Minutes
   */
  public evaluateWorkMetrics(params: {
    checkInAt: Date;
    checkOutAt: Date;
    lateMinutes: number;
    shiftStartTime: string;
    shiftEndTime: string;
  }): {
    workMinutes: number;
    overtimeMinutes: number;
    status: AttendanceStatus;
  } {
    const workMinutes = Math.max(
      0,
      Math.floor(
        (params.checkOutAt.getTime() - params.checkInAt.getTime()) / 60000
      )
    );

    const shiftDurationMinutes = this.calculateShiftDurationMinutes(
      params.shiftStartTime,
      params.shiftEndTime
    );

    const overtimeMinutes =
      workMinutes > shiftDurationMinutes
        ? workMinutes - shiftDurationMinutes
        : 0;

    // Rule 6: Present >= 8h (480 mins), Half Day >= 4h (240 mins) and < 8h, Absent < 4h
    let status: AttendanceStatus;
    if (workMinutes >= 480) {
      status = params.lateMinutes > 0 ? 'LATE' : 'PRESENT';
    } else if (workMinutes >= 240) {
      status = 'HALF_DAY';
    } else {
      status = 'ABSENT';
    }

    return { workMinutes, overtimeMinutes, status };
  }

  public async checkIn(
    organizationId: string,
    actorUserId: string,
    dto: CheckInDto,
    ipAddress?: string | null
  ): Promise<AttendanceLogResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const employee = await this.resolveEmployee(
      organizationId,
      actorUserId,
      dto.employeeId
    );

    const employeeRecord = employee as unknown as { shiftId?: string | null };
    const shift = await this.resolveEmployeeShift(
      organizationId,
      employeeRecord.shiftId ?? null
    );

    const orgSettings = await this.settings.getSettings(organizationId);
    const checkInTimestamp = dto.checkInAt ? new Date(dto.checkInAt) : new Date();
    const { attendanceDate, minutesFromMidnight } = this.getLocalDateAndMinutes(
      checkInTimestamp,
      orgSettings.timezone
    );

    // Rule 1: Employee cannot check in twice on the same attendance date
    const existingLog = await this.repository.findByEmployeeAndDate(
      employee.id,
      attendanceDate
    );
    if (existingLog && existingLog.checkInAt) {
      throw new ConflictError(
        'Employee has already checked in for this attendance date',
        ErrorCode.ATTENDANCE_ALREADY_CHECKED_IN
      );
    }

    // Rule 5: Late Minutes = checkIn - shift start (if beyond graceMinutes)
    const shiftStartMinutes = this.parseTimeToMinutes(shift.startTime);
    const lateMinutes =
      minutesFromMidnight > shiftStartMinutes + shift.graceMinutes
        ? minutesFromMidnight - shiftStartMinutes
        : 0;

    const initialStatus: AttendanceStatus = lateMinutes > 0 ? 'LATE' : 'PRESENT';

    const created = await this.repository.create({
      organizationId,
      employeeId: employee.id,
      shiftId: shift.id,
      attendanceDate,
      checkInAt: checkInTimestamp,
      lateMinutes,
      status: initialStatus,
      ipAddress,
      notes: dto.notes,
    });

    auditLogger.info('Employee checked in', {
      action: 'ATTENDANCE_CHECKIN',
      organizationId,
      actorId: actorUserId,
      employeeId: employee.id,
      attendanceId: created.id,
      lateMinutes,
      status: initialStatus,
    });

    return this.mapAttendanceResponse(created);
  }

  public async checkOut(
    organizationId: string,
    actorUserId: string,
    dto: CheckOutDto
  ): Promise<AttendanceLogResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const employee = await this.resolveEmployee(
      organizationId,
      actorUserId,
      dto.employeeId
    );

    const orgSettings = await this.settings.getSettings(organizationId);
    const checkOutTimestamp = dto.checkOutAt ? new Date(dto.checkOutAt) : new Date();
    const { attendanceDate } = this.getLocalDateAndMinutes(
      checkOutTimestamp,
      orgSettings.timezone
    );

    // Rule 2: Employee must check in before checkout
    const existingLog = await this.repository.findByEmployeeAndDate(
      employee.id,
      attendanceDate
    );
    if (!existingLog || !existingLog.checkInAt) {
      throw new BadRequestError(
        'Employee must check in before checking out',
        ErrorCode.ATTENDANCE_NOT_CHECKED_IN
      );
    }

    if (existingLog.checkOutAt) {
      throw new ConflictError(
        'Employee has already checked out for this attendance date',
        ErrorCode.ATTENDANCE_ALREADY_CHECKED_OUT
      );
    }

    if (checkOutTimestamp.getTime() < existingLog.checkInAt.getTime()) {
      throw new BadRequestError(
        'Check-out time cannot be earlier than check-in time',
        ErrorCode.BAD_REQUEST
      );
    }

    const shiftStartTime = existingLog.shift?.startTime ?? '09:00';
    const shiftEndTime = existingLog.shift?.endTime ?? '18:00';

    const { workMinutes, overtimeMinutes, status } = this.evaluateWorkMetrics({
      checkInAt: existingLog.checkInAt,
      checkOutAt: checkOutTimestamp,
      lateMinutes: existingLog.lateMinutes,
      shiftStartTime,
      shiftEndTime,
    });

    const updated = await this.repository.update(existingLog.id, {
      checkOutAt: checkOutTimestamp,
      workMinutes,
      overtimeMinutes,
      status,
      notes: dto.notes ?? existingLog.notes,
    });

    auditLogger.info('Employee checked out', {
      action: 'ATTENDANCE_CHECKOUT',
      organizationId,
      actorId: actorUserId,
      employeeId: employee.id,
      attendanceId: updated.id,
      workMinutes,
      overtimeMinutes,
      status,
    });

    return this.mapAttendanceResponse(updated);
  }

  public async regularizeAttendance(
    organizationId: string,
    attendanceId: string,
    dto: RegularizeAttendanceDto,
    actorUserId: string
  ): Promise<AttendanceLogResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const existing = await this.repository.findByIdAndOrganization(
      attendanceId,
      organizationId
    );
    if (!existing) {
      throw new NotFoundError(
        'Attendance log not found in organization',
        ErrorCode.ATTENDANCE_NOT_FOUND
      );
    }

    const checkInAt = new Date(dto.checkInAt);
    const checkOutAt = new Date(dto.checkOutAt);
    if (checkOutAt.getTime() < checkInAt.getTime()) {
      throw new BadRequestError(
        'Regularized check-out time cannot be earlier than check-in time',
        ErrorCode.BAD_REQUEST
      );
    }

    const shiftStartTime = existing.shift?.startTime ?? '09:00';
    const shiftEndTime = existing.shift?.endTime ?? '18:00';

    const metrics = this.evaluateWorkMetrics({
      checkInAt,
      checkOutAt,
      lateMinutes: 0,
      shiftStartTime,
      shiftEndTime,
    });

    const finalStatus = dto.status ?? metrics.status;

    const updated = await this.repository.update(attendanceId, {
      checkInAt,
      checkOutAt,
      workMinutes: metrics.workMinutes,
      overtimeMinutes: metrics.overtimeMinutes,
      lateMinutes: 0,
      status: finalStatus,
      notes: dto.notes,
      regularized: true,
      regularizedBy: actorUserId,
      regularizedAt: new Date(),
    });

    auditLogger.info('Attendance regularized', {
      action: 'ATTENDANCE_REGULARIZED',
      organizationId,
      actorId: actorUserId,
      attendanceId,
      employeeId: existing.employeeId,
      status: finalStatus,
    });

    return this.mapAttendanceResponse(updated);
  }

  public async getMyAttendance(
    organizationId: string,
    userId: string,
    query: ListAttendanceQueryDto
  ): Promise<PaginatedAttendanceResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const employee = await this.resolveEmployee(organizationId, userId);
    return this.listAttendance(organizationId, {
      ...query,
      employeeId: employee.id,
    });
  }

  public async listAttendance(
    organizationId: string,
    query: ListAttendanceQueryDto
  ): Promise<PaginatedAttendanceResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const sortBy = query.sortBy ?? 'attendanceDate';
    const sortOrder = query.sortOrder ?? 'desc';

    const startDate = query.startDate
      ? new Date(`${query.startDate.slice(0, 10)}T00:00:00.000Z`)
      : undefined;
    const endDate = query.endDate
      ? new Date(`${query.endDate.slice(0, 10)}T23:59:59.999Z`)
      : undefined;

    const { logs, total } = await this.repository.findAllByOrganization({
      organizationId,
      page,
      limit,
      employeeId: query.employeeId,
      shiftId: query.shiftId,
      status: query.status,
      startDate,
      endDate,
      sortBy,
      sortOrder,
    });

    return {
      items: logs.map((l) => this.mapAttendanceResponse(l)),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  /**
   * Advanced Feature: EMPLOYEE ATTENDANCE TIMELINE with AUTO HOLIDAY & AUTO WEEK OFF DETECTION
   */
  public async getEmployeeAttendanceTimeline(
    organizationId: string,
    employeeId: string,
    startDateStr?: string,
    endDateStr?: string
  ): Promise<EmployeeAttendanceTimelineResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const employee = await this.employeesRepo.findByIdAndOrganization(
      employeeId,
      organizationId
    );
    if (!employee) {
      throw new NotFoundError(
        'Employee not found in organization',
        ErrorCode.EMPLOYEE_NOT_FOUND
      );
    }

    const now = new Date();
    const defaultStart = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}-01`;
    const startIso = startDateStr ? startDateStr.slice(0, 10) : defaultStart;
    const endIso = endDateStr
      ? endDateStr.slice(0, 10)
      : now.toISOString().slice(0, 10);

    const startDate = new Date(`${startIso}T00:00:00.000Z`);
    const endDate = new Date(`${endIso}T23:59:59.999Z`);

    const employeeRecord = employee as unknown as { shiftId?: string | null };
    const shift = await this.resolveEmployeeShift(
      organizationId,
      employeeRecord.shiftId ?? null
    ).catch(() => null);

    const workingDaysSet = new Set<string>(
      shift && Array.isArray(shift.workingDays)
        ? (shift.workingDays as string[])
        : ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY']
    );

    const [logs, holidays, approvedLeaves] = await Promise.all([
      this.repository.findByEmployeeInDateRange(
        organizationId,
        employeeId,
        startDate,
        endDate
      ),
      this.holidaysRepo.findHolidaysInDateRange(organizationId, startDate, endDate),
      prisma.leaveRequest.findMany({
        where: {
          organizationId,
          employeeId,
          status: 'APPROVED',
          startDate: { lte: endDate },
          endDate: { gte: startDate },
        },
      }),
    ]);

    const logByDate = new Map<string, AttendanceLogWithRelations>();
    for (const log of logs) {
      logByDate.set(log.attendanceDate.toISOString().slice(0, 10), log);
    }

    const holidayByDate = new Map<string, string>();
    for (const h of holidays) {
      if (!h.isOptional) {
        holidayByDate.set(h.date.toISOString().slice(0, 10), h.name);
      }
    }

    const leaveDatesSet = new Set<string>();
    for (const lr of approvedLeaves) {
      const cur = new Date(lr.startDate);
      const end = new Date(lr.endDate);
      while (cur <= end) {
        leaveDatesSet.add(cur.toISOString().slice(0, 10));
        cur.setUTCDate(cur.getUTCDate() + 1);
      }
    }

    const timeline: AttendanceTimelineDayDto[] = [];
    const summary = {
      totalDays: 0,
      presentDays: 0,
      lateDays: 0,
      halfDays: 0,
      absentDays: 0,
      onLeaveDays: 0,
      holidays: 0,
      weekOffs: 0,
      totalWorkMinutes: 0,
      totalOvertimeMinutes: 0,
      totalLateMinutes: 0,
    };

    const cursor = new Date(startDate);
    while (cursor <= endDate) {
      const dStr = cursor.toISOString().slice(0, 10);
      const dayOfWeek = DAY_NAMES[cursor.getUTCDay()];
      const log = logByDate.get(dStr);
      const holidayName = holidayByDate.get(dStr) ?? null;
      const isHoliday = Boolean(holidayName);
      const isWeekOff = !workingDaysSet.has(dayOfWeek);
      const isOnLeave = leaveDatesSet.has(dStr);

      let status: AttendanceStatus;
      if (log) {
        status = log.status as AttendanceStatus;
      } else if (isOnLeave) {
        status = 'ON_LEAVE';
      } else if (isHoliday) {
        status = 'HOLIDAY';
      } else if (isWeekOff) {
        status = 'WEEK_OFF';
      } else {
        status = 'ABSENT';
      }

      summary.totalDays += 1;
      if (status === 'PRESENT') summary.presentDays += 1;
      else if (status === 'LATE') summary.lateDays += 1;
      else if (status === 'HALF_DAY') summary.halfDays += 1;
      else if (status === 'ABSENT') summary.absentDays += 1;
      else if (status === 'ON_LEAVE') summary.onLeaveDays += 1;
      else if (status === 'HOLIDAY') summary.holidays += 1;
      else if (status === 'WEEK_OFF') summary.weekOffs += 1;

      summary.totalWorkMinutes += log?.workMinutes ?? 0;
      summary.totalOvertimeMinutes += log?.overtimeMinutes ?? 0;
      summary.totalLateMinutes += log?.lateMinutes ?? 0;

      timeline.push({
        date: dStr,
        dayOfWeek,
        status,
        isHoliday,
        holidayName,
        isWeekOff,
        checkInAt: log?.checkInAt ?? null,
        checkOutAt: log?.checkOutAt ?? null,
        workMinutes: log?.workMinutes ?? 0,
        overtimeMinutes: log?.overtimeMinutes ?? 0,
        lateMinutes: log?.lateMinutes ?? 0,
        regularized: log?.regularized ?? false,
        notes: log?.notes ?? null,
      });

      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }

    return {
      employeeId: employee.id,
      employeeCode: employee.employeeCode,
      startDate: startIso,
      endDate: endIso,
      summary,
      timeline,
    };
  }
}

export const attendanceService = new AttendanceService();
