import { prisma } from '../../src/config/database';
import { ShiftsService } from '../../src/modules/shifts/shifts.service';
import {
  ShiftsRepository,
  ShiftWithCounts,
} from '../../src/modules/shifts/shifts.repository';
import { HolidaysService } from '../../src/modules/holidays/holidays.service';
import { HolidaysRepository } from '../../src/modules/holidays/holidays.repository';
import { AttendanceService } from '../../src/modules/attendance/attendance.service';
import {
  AttendanceRepository,
  AttendanceLogWithRelations,
} from '../../src/modules/attendance/attendance.repository';
import { LeavesService } from '../../src/modules/leaves/leaves.service';
import {
  LeavesRepository,
  LeaveBalanceWithRelations,
  LeaveRequestWithRelations,
} from '../../src/modules/leaves/leaves.repository';
import {
  EmployeesRepository,
  EmployeeWithRelations,
} from '../../src/modules/employees/employees.repository';
import { SettingsService } from '../../src/modules/settings/settings.service';
import { FeaturesService } from '../../src/modules/features/features.service';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../../src/core/exceptions/app-error';
import { ErrorCode } from '../../src/core/exceptions/error-codes';
import { SystemRole } from '../../src/core/rbac/rbac.constants';

describe('Sprint 3 HRMS (Shifts, Holidays, Attendance & Leaves) Unit Tests', () => {
  const orgId = '22222222-2222-4222-8222-222222222222';
  const userId = '11111111-1111-4111-8111-111111111111';
  const managerUserId = '11111111-1111-4111-8111-111111111112';
  const empId = '66666666-6666-4666-8666-666666666666';
  const managerEmpId = '66666666-6666-4666-8666-666666666667';
  const deptId = '33333333-3333-4333-8333-333333333333';
  const teamId = '44444444-4444-4444-8444-444444444444';
  const desigId = '55555555-5555-4555-8555-555555555555';
  const shiftId = '77777777-7777-4777-8777-777777777771';
  const holidayId = '77777777-7777-4777-8777-777777777772';
  const attendanceId = '77777777-7777-4777-8777-777777777773';
  const leaveTypeId = '77777777-7777-4777-8777-777777777774';
  const leaveBalanceId = '77777777-7777-4777-8777-777777777775';
  const leaveRequestId = '77777777-7777-4777-8777-777777777776';
  const now = new Date('2026-06-15T09:00:00.000Z');

  let mockFeatures: jest.Mocked<FeaturesService>;
  let mockSettings: jest.Mocked<SettingsService>;
  let mockEmployeesRepo: jest.Mocked<EmployeesRepository>;
  let mockShiftsRepo: jest.Mocked<ShiftsRepository>;
  let mockHolidaysRepo: jest.Mocked<HolidaysRepository>;
  let mockAttendanceRepo: jest.Mocked<AttendanceRepository>;
  let mockLeavesRepo: jest.Mocked<LeavesRepository>;

  const sampleShift: ShiftWithCounts = {
    id: shiftId,
    organizationId: orgId,
    name: 'General Shift',
    description: 'Standard 9-to-6 shift',
    startTime: '09:00',
    endTime: '18:00',
    graceMinutes: 15,
    workingDays: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'],
    isDefault: true,
    isActive: true,
    createdAt: now,
    updatedAt: now,
    _count: {
      employees: 0,
      attendanceLogs: 10,
    },
  };

  const sampleHoliday = {
    id: holidayId,
    organizationId: orgId,
    name: 'Founder Day',
    date: new Date('2026-06-17T00:00:00.000Z'),
    holidayType: 'NATIONAL',
    isOptional: false,
    description: 'Annual company holiday',
    createdAt: now,
    updatedAt: now,
  };

  const createMockEmployee = (
    overrides?: Partial<EmployeeWithRelations>
  ): EmployeeWithRelations => ({
    id: empId,
    organizationId: orgId,
    userId,
    employeeCode: 'EMP-000001',
    departmentId: deptId,
    teamId,
    designationId: desigId,
    managerId: managerEmpId,
    shiftId,
    joiningDate: now,
    employmentType: 'FULL_TIME',
    status: 'ACTIVE',
    createdAt: now,
    updatedAt: now,
    user: {
      id: userId,
      email: 'ada@nexus-ai.io',
      firstName: 'Ada',
      lastName: 'Lovelace',
      status: 'ACTIVE',
    },
    department: { id: deptId, name: 'Engineering' },
    team: { id: teamId, name: 'Core Platform' },
    designation: { id: desigId, title: 'Principal Engineer', level: 8 },
    manager: {
      id: managerEmpId,
      employeeCode: 'EMP-000002',
      user: {
        firstName: 'Grace',
        lastName: 'Hopper',
      },
    },
    skills: [],
    documents: [],
    assets: [],
    _count: { directReports: 0 },
    ...overrides,
  });

  const createSampleAttendanceLog = (
    overrides?: Partial<AttendanceLogWithRelations>
  ): AttendanceLogWithRelations => ({
    id: attendanceId,
    organizationId: orgId,
    employeeId: empId,
    shiftId,
    attendanceDate: new Date('2026-06-15T00:00:00.000Z'),
    checkInAt: new Date('2026-06-15T09:05:00.000Z'),
    checkOutAt: null,
    workMinutes: 0,
    overtimeMinutes: 0,
    lateMinutes: 0,
    status: 'PRESENT',
    ipAddress: '127.0.0.1',
    notes: 'Checked in from web',
    regularized: false,
    regularizedBy: null,
    regularizedAt: null,
    createdAt: now,
    updatedAt: now,
    employee: {
      id: empId,
      employeeCode: 'EMP-000001',
      user: {
        firstName: 'Ada',
        lastName: 'Lovelace',
      },
    },
    shift: {
      id: shiftId,
      name: 'General Shift',
      startTime: '09:00',
      endTime: '18:00',
    },
    ...overrides,
  });

  const sampleLeaveType = {
    id: leaveTypeId,
    organizationId: orgId,
    name: 'Annual Privilege Leave',
    code: 'PL',
    description: 'Paid privilege leave',
    annualQuota: 18,
    isPaid: true,
    carryForwardAllowed: true,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  };

  const sampleLeaveBalance: LeaveBalanceWithRelations = {
    id: leaveBalanceId,
    organizationId: orgId,
    employeeId: empId,
    leaveTypeId,
    year: 2026,
    allocatedDays: 18,
    usedDays: 2,
    pendingDays: 0,
    availableDays: 16,
    createdAt: now,
    updatedAt: now,
    leaveType: {
      id: leaveTypeId,
      name: 'Annual Privilege Leave',
      code: 'PL',
      isPaid: true,
    },
  };

  const createSampleLeaveRequest = (
    overrides?: Partial<LeaveRequestWithRelations>
  ): LeaveRequestWithRelations => ({
    id: leaveRequestId,
    organizationId: orgId,
    employeeId: empId,
    leaveTypeId,
    managerId: managerEmpId,
    startDate: new Date('2026-06-18T00:00:00.000Z'),
    endDate: new Date('2026-06-19T00:00:00.000Z'),
    totalDays: 2,
    reason: 'Family vacation',
    status: 'PENDING',
    approvedById: null,
    reviewComment: null,
    reviewedAt: null,
    createdAt: now,
    updatedAt: now,
    employee: {
      id: empId,
      employeeCode: 'EMP-000001',
      user: {
        firstName: 'Ada',
        lastName: 'Lovelace',
      },
    },
    leaveType: {
      id: leaveTypeId,
      name: 'Annual Privilege Leave',
      code: 'PL',
    },
    manager: {
      id: managerEmpId,
      employeeCode: 'EMP-000002',
      user: {
        firstName: 'Grace',
        lastName: 'Hopper',
      },
    },
    ...overrides,
  });

  beforeEach(() => {
    mockFeatures = {
      assertFeatureEnabled: jest.fn().mockResolvedValue(undefined),
      isFeatureEnabled: jest.fn().mockResolvedValue(true),
    } as unknown as jest.Mocked<FeaturesService>;

    mockSettings = {
      getSettings: jest.fn().mockResolvedValue({
        id: 'set-1',
        organizationId: orgId,
        timezone: 'UTC',
        dateFormat: 'YYYY-MM-DD',
        currency: 'USD',
        language: 'en',
        theme: 'light',
        updatedAt: now,
      }),
    } as unknown as jest.Mocked<SettingsService>;

    mockEmployeesRepo = {
      findByIdAndOrganization: jest
        .fn()
        .mockResolvedValue(createMockEmployee()),
      findByUserAndOrganization: jest
        .fn()
        .mockResolvedValue(createMockEmployee()),
    } as unknown as jest.Mocked<EmployeesRepository>;

    mockShiftsRepo = {
      findAllByOrganization: jest
        .fn()
        .mockResolvedValue({ shifts: [sampleShift], total: 1 }),
      findByIdAndOrganization: jest.fn().mockResolvedValue(sampleShift),
      findByNameAndOrganization: jest.fn().mockResolvedValue(null),
      findDefaultShift: jest.fn().mockResolvedValue(sampleShift),
      unsetDefaultShifts: jest.fn().mockResolvedValue(undefined),
      create: jest.fn().mockResolvedValue(sampleShift),
      update: jest.fn().mockResolvedValue(sampleShift),
      delete: jest.fn().mockResolvedValue(undefined),
      getShiftUtilizationStats: jest.fn().mockResolvedValue([
        {
          shift: sampleShift,
          avgWorkMinutes: 510,
          avgLateMinutes: 5,
          totalOvertimeMinutes: 120,
        },
      ]),
    } as unknown as jest.Mocked<ShiftsRepository>;

    mockHolidaysRepo = {
      findAllByOrganization: jest
        .fn()
        .mockResolvedValue({ holidays: [sampleHoliday], total: 1 }),
      findByIdAndOrganization: jest.fn().mockResolvedValue(sampleHoliday),
      findHolidaysInDateRange: jest.fn().mockResolvedValue([sampleHoliday]),
      create: jest.fn().mockResolvedValue(sampleHoliday),
      update: jest.fn().mockResolvedValue(sampleHoliday),
      delete: jest.fn().mockResolvedValue(undefined),
    } as unknown as jest.Mocked<HolidaysRepository>;

    mockAttendanceRepo = {
      findByEmployeeAndDate: jest.fn().mockResolvedValue(null),
      findByIdAndOrganization: jest
        .fn()
        .mockResolvedValue(createSampleAttendanceLog()),
      findAllByOrganization: jest.fn().mockResolvedValue({
        logs: [createSampleAttendanceLog()],
        total: 1,
      }),
      findByEmployeeInDateRange: jest
        .fn()
        .mockResolvedValue([createSampleAttendanceLog()]),
      create: jest.fn().mockResolvedValue(createSampleAttendanceLog()),
      update: jest.fn().mockResolvedValue(createSampleAttendanceLog()),
    } as unknown as jest.Mocked<AttendanceRepository>;

    mockLeavesRepo = {
      findAllLeaveTypes: jest.fn().mockResolvedValue([sampleLeaveType]),
      findLeaveTypeById: jest.fn().mockResolvedValue(sampleLeaveType),
      findLeaveTypeByCode: jest.fn().mockResolvedValue(null),
      createLeaveType: jest.fn().mockResolvedValue(sampleLeaveType),
      updateLeaveType: jest.fn().mockResolvedValue(sampleLeaveType),
      deleteLeaveType: jest.fn().mockResolvedValue(undefined),
      findBalancesByEmployee: jest
        .fn()
        .mockResolvedValue([sampleLeaveBalance]),
      findBalance: jest.fn().mockResolvedValue(sampleLeaveBalance),
      upsertBalance: jest.fn().mockResolvedValue(sampleLeaveBalance),
      findLeaveRequestById: jest
        .fn()
        .mockResolvedValue(createSampleLeaveRequest()),
      findAllLeaveRequests: jest.fn().mockResolvedValue({
        requests: [createSampleLeaveRequest()],
        total: 1,
      }),
      findLeaveRequestsInDateRange: jest
        .fn()
        .mockResolvedValue([createSampleLeaveRequest({ status: 'APPROVED' })]),
    } as unknown as jest.Mocked<LeavesRepository>;
  });

  // =========================================================================
  // 1. SHIFTS SERVICE
  // =========================================================================
  describe('ShiftsService', () => {
    it('lists, gets, creates, updates, deletes shifts and builds utilization report', async () => {
      const service = new ShiftsService(mockShiftsRepo, mockFeatures);

      const listRes = await service.listShifts(orgId, { page: 1, limit: 20 });
      expect(listRes.items).toHaveLength(1);
      expect(listRes.items[0].name).toBe('General Shift');

      const getRes = await service.getShiftById(orgId, shiftId);
      expect(getRes.id).toBe(shiftId);

      const created = await service.createShift(
        orgId,
        {
          name: 'Morning Shift',
          startTime: '08:00',
          endTime: '17:00',
          isDefault: true,
        },
        userId
      );
      expect(created.id).toBe(shiftId);
      expect(mockShiftsRepo.unsetDefaultShifts).toHaveBeenCalledWith(orgId);

      const updated = await service.updateShift(
        orgId,
        shiftId,
        {
          name: 'Updated Shift',
          isDefault: true,
        },
        userId
      );
      expect(updated.id).toBe(shiftId);

      const report = await service.getShiftUtilizationReport(orgId);
      expect(report.organizationId).toBe(orgId);
      expect(report.shifts).toHaveLength(1);
      expect(report.shifts[0].averageWorkMinutes).toBe(510);

      const deleted = await service.deleteShift(orgId, shiftId, userId);
      expect(deleted.deleted).toBe(true);
    });

    it('rejects duplicate shift name and blocks deleting shift with assigned employees', async () => {
      const service = new ShiftsService(mockShiftsRepo, mockFeatures);

      mockShiftsRepo.findByNameAndOrganization.mockResolvedValueOnce(sampleShift);
      await expect(
        service.createShift(
          orgId,
          {
            name: 'General Shift',
            startTime: '09:00',
            endTime: '18:00',
          },
          userId
        )
      ).rejects.toThrow(ConflictError);

      mockShiftsRepo.findByIdAndOrganization.mockResolvedValueOnce({
        ...sampleShift,
        _count: { employees: 3, attendanceLogs: 5 },
      });
      await expect(service.deleteShift(orgId, shiftId, userId)).rejects.toThrow(
        BadRequestError
      );

      mockShiftsRepo.findByIdAndOrganization.mockResolvedValueOnce(null);
      await expect(service.getShiftById(orgId, 'missing')).rejects.toThrow(
        NotFoundError
      );
    });
  });

  // =========================================================================
  // 2. HOLIDAYS SERVICE
  // =========================================================================
  describe('HolidaysService', () => {
    it('lists, gets, creates, updates, deletes holidays and builds 12-month calendar', async () => {
      const service = new HolidaysService(mockHolidaysRepo, mockFeatures);

      const listRes = await service.listHolidays(orgId, {
        page: 1,
        limit: 20,
        year: 2026,
      });
      expect(listRes.items).toHaveLength(1);

      const single = await service.getHolidayById(orgId, holidayId);
      expect(single.name).toBe('Founder Day');

      const created = await service.createHoliday(
        orgId,
        {
          name: 'Founder Day',
          date: '2026-06-17',
          holidayType: 'NATIONAL',
        },
        userId
      );
      expect(created.id).toBe(holidayId);

      const updated = await service.updateHoliday(
        orgId,
        holidayId,
        {
          name: 'Global Founder Day',
          isOptional: true,
        },
        userId
      );
      expect(updated.id).toBe(holidayId);

      const calendar = await service.getHolidayCalendar(orgId, 2026);
      expect(calendar.year).toBe(2026);
      expect(calendar.totalHolidays).toBe(1);
      expect(calendar.mandatoryCount).toBe(1);
      expect(calendar.months).toHaveLength(12);
      expect(calendar.months[5].holidays).toHaveLength(1);

      const del = await service.deleteHoliday(orgId, holidayId, userId);
      expect(del.deleted).toBe(true);
    });

    it('throws NotFoundError when holiday does not exist', async () => {
      const service = new HolidaysService(mockHolidaysRepo, mockFeatures);
      mockHolidaysRepo.findByIdAndOrganization.mockResolvedValueOnce(null);
      await expect(service.getHolidayById(orgId, 'missing')).rejects.toThrow(
        NotFoundError
      );
    });
  });

  // =========================================================================
  // 3. ATTENDANCE SERVICE
  // =========================================================================
  describe('AttendanceService', () => {
    it('checks in on-time within grace period as PRESENT and prevents double check-in', async () => {
      const service = new AttendanceService(
        mockAttendanceRepo,
        mockEmployeesRepo,
        mockShiftsRepo,
        mockHolidaysRepo,
        mockSettings,
        mockFeatures
      );

      // On-time check-in (09:10 UTC vs 09:00 start + 15m grace)
      const checkInRes = await service.checkIn(
        orgId,
        userId,
        {
          checkInAt: '2026-06-15T09:10:00.000Z',
        },
        '127.0.0.1'
      );
      expect(checkInRes.status).toBe('PRESENT');
      expect(mockAttendanceRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'PRESENT',
          lateMinutes: 0,
        })
      );

      // Double check-in should fail
      mockAttendanceRepo.findByEmployeeAndDate.mockResolvedValueOnce(
        createSampleAttendanceLog()
      );
      await expect(
        service.checkIn(orgId, userId, {
          checkInAt: '2026-06-15T09:20:00.000Z',
        })
      ).rejects.toThrow(ConflictError);
    });

    it('marks check-in as LATE when exceeding shift start + graceMinutes', async () => {
      const service = new AttendanceService(
        mockAttendanceRepo,
        mockEmployeesRepo,
        mockShiftsRepo,
        mockHolidaysRepo,
        mockSettings,
        mockFeatures
      );

      // 09:30 UTC vs 09:00 start (grace 15m) -> 30 late minutes, status LATE
      await service.checkIn(orgId, userId, {
        checkInAt: '2026-06-15T09:30:00.000Z',
      });

      expect(mockAttendanceRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'LATE',
          lateMinutes: 30,
        })
      );
    });

    it('calculates workMinutes, overtimeMinutes, and auto-status on check-out', async () => {
      const service = new AttendanceService(
        mockAttendanceRepo,
        mockEmployeesRepo,
        mockShiftsRepo,
        mockHolidaysRepo,
        mockSettings,
        mockFeatures
      );

      // 1) Full day with overtime: check-in 09:00, check-out 19:00 (600 mins > 540 shift mins -> 60 overtime mins)
      mockAttendanceRepo.findByEmployeeAndDate.mockResolvedValueOnce(
        createSampleAttendanceLog({
          checkInAt: new Date('2026-06-15T09:00:00.000Z'),
          checkOutAt: null,
          lateMinutes: 0,
          status: 'PRESENT',
        })
      );

      await service.checkOut(orgId, userId, {
        checkOutAt: '2026-06-15T19:00:00.000Z',
      });

      expect(mockAttendanceRepo.update).toHaveBeenCalledWith(
        attendanceId,
        expect.objectContaining({
          workMinutes: 600,
          overtimeMinutes: 60,
          status: 'PRESENT',
        })
      );

      // 2) Half day: check-in 09:00, check-out 14:00 (300 mins -> >= 240 & < 480 -> HALF_DAY)
      mockAttendanceRepo.findByEmployeeAndDate.mockResolvedValueOnce(
        createSampleAttendanceLog({
          checkInAt: new Date('2026-06-15T09:00:00.000Z'),
          checkOutAt: null,
          lateMinutes: 0,
          status: 'PRESENT',
        })
      );

      await service.checkOut(orgId, userId, {
        checkOutAt: '2026-06-15T14:00:00.000Z',
      });

      expect(mockAttendanceRepo.update).toHaveBeenCalledWith(
        attendanceId,
        expect.objectContaining({
          workMinutes: 300,
          overtimeMinutes: 0,
          status: 'HALF_DAY',
        })
      );

      // 3) Short duration (< 4h): check-in 09:00, check-out 11:00 (120 mins -> ABSENT)
      mockAttendanceRepo.findByEmployeeAndDate.mockResolvedValueOnce(
        createSampleAttendanceLog({
          checkInAt: new Date('2026-06-15T09:00:00.000Z'),
          checkOutAt: null,
          lateMinutes: 0,
          status: 'PRESENT',
        })
      );

      await service.checkOut(orgId, userId, {
        checkOutAt: '2026-06-15T11:00:00.000Z',
      });

      expect(mockAttendanceRepo.update).toHaveBeenCalledWith(
        attendanceId,
        expect.objectContaining({
          workMinutes: 120,
          status: 'ABSENT',
        })
      );
    });

    it('enforces check-in before check-out and prevents double check-out', async () => {
      const service = new AttendanceService(
        mockAttendanceRepo,
        mockEmployeesRepo,
        mockShiftsRepo,
        mockHolidaysRepo,
        mockSettings,
        mockFeatures
      );

      // No check-in record found
      mockAttendanceRepo.findByEmployeeAndDate.mockResolvedValueOnce(null);
      await expect(
        service.checkOut(orgId, userId, {
          checkOutAt: '2026-06-15T18:00:00.000Z',
        })
      ).rejects.toThrow(BadRequestError);

      // Already checked out
      mockAttendanceRepo.findByEmployeeAndDate.mockResolvedValueOnce(
        createSampleAttendanceLog({
          checkInAt: new Date('2026-06-15T09:00:00.000Z'),
          checkOutAt: new Date('2026-06-15T18:00:00.000Z'),
        })
      );
      await expect(
        service.checkOut(orgId, userId, {
          checkOutAt: '2026-06-15T19:00:00.000Z',
        })
      ).rejects.toThrow(ConflictError);
    });

    it('regularizes attendance and generates employee timeline with auto holiday & week-off detection', async () => {
      const service = new AttendanceService(
        mockAttendanceRepo,
        mockEmployeesRepo,
        mockShiftsRepo,
        mockHolidaysRepo,
        mockSettings,
        mockFeatures
      );

      jest.spyOn(prisma.leaveRequest, 'findMany').mockResolvedValueOnce([]);

      const regRes = await service.regularizeAttendance(
        orgId,
        attendanceId,
        {
          checkInAt: '2026-06-15T09:00:00.000Z',
          checkOutAt: '2026-06-15T18:00:00.000Z',
          status: 'PRESENT',
          notes: 'Badge reader issue verified by manager',
        },
        managerUserId
      );
      expect(regRes.id).toBe(attendanceId);
      expect(mockAttendanceRepo.update).toHaveBeenCalledWith(
        attendanceId,
        expect.objectContaining({
          workMinutes: 540,
          regularized: true,
          regularizedBy: managerUserId,
        })
      );

      // Timeline from 2026-06-15 (Mon) to 2026-06-21 (Sun)
      // 2026-06-15: PRESENT (log exists)
      // 2026-06-17: HOLIDAY (Founder Day)
      // 2026-06-20 & 2026-06-21: WEEK_OFF (Sat/Sun)
      const timeline = await service.getEmployeeAttendanceTimeline(
        orgId,
        empId,
        '2026-06-15',
        '2026-06-21'
      );
      expect(timeline.timeline).toHaveLength(7);
      expect(timeline.summary.presentDays).toBe(1);
      expect(timeline.summary.holidays).toBe(1);
      expect(timeline.summary.weekOffs).toBe(2);
      expect(timeline.summary.absentDays).toBe(3);

      const myAttendance = await service.getMyAttendance(orgId, userId, {
        page: 1,
        limit: 20,
      });
      expect(myAttendance.items).toHaveLength(1);

      const orgAttendance = await service.listAttendance(orgId, {
        page: 1,
        limit: 20,
      });
      expect(orgAttendance.items).toHaveLength(1);
    });
  });

  // =========================================================================
  // 4. LEAVES SERVICE
  // =========================================================================
  describe('LeavesService', () => {
    let txMock: {
      leaveBalance: { update: jest.Mock };
      leaveRequest: { create: jest.Mock; update: jest.Mock };
      attendanceLog: { upsert: jest.Mock };
      auditLog: { create: jest.Mock };
    };

    beforeEach(() => {
      txMock = {
        leaveBalance: {
          update: jest.fn().mockResolvedValue(sampleLeaveBalance),
        },
        leaveRequest: {
          create: jest.fn().mockResolvedValue(createSampleLeaveRequest()),
          update: jest
            .fn()
            .mockResolvedValue(createSampleLeaveRequest({ status: 'APPROVED' })),
        },
        attendanceLog: {
          upsert: jest.fn().mockResolvedValue({}),
        },
        auditLog: {
          create: jest.fn().mockResolvedValue({}),
        },
      };

      jest
        .spyOn(prisma, '$transaction')
        .mockImplementation((async (callback: (tx: unknown) => Promise<unknown>) =>
          callback(txMock)) as unknown as typeof prisma.$transaction);
    });

    it('manages leave types and employee leave balance summaries', async () => {
      const service = new LeavesService(
        mockLeavesRepo,
        mockEmployeesRepo,
        mockFeatures
      );

      const types = await service.listLeaveTypes(orgId);
      expect(types).toHaveLength(1);
      expect(types[0].code).toBe('PL');

      const createdType = await service.createLeaveType(
        orgId,
        {
          name: 'Sick Leave',
          code: 'sl',
          annualQuota: 12,
        },
        userId
      );
      expect(createdType.id).toBe(leaveTypeId);

      const updatedType = await service.updateLeaveType(
        orgId,
        leaveTypeId,
        {
          annualQuota: 20,
        },
        userId
      );
      expect(updatedType.id).toBe(leaveTypeId);

      const summary = await service.getLeaveBalanceSummary(orgId, empId, 2026);
      expect(summary.totalAvailableDays).toBe(16);
      expect(summary.balances).toHaveLength(1);

      const mySummary = await service.getMyLeaveBalanceSummary(
        orgId,
        userId,
        2026
      );
      expect(mySummary.totalAllocatedDays).toBe(18);

      const allocated = await service.allocateLeaveBalance(
        orgId,
        {
          employeeId: empId,
          leaveTypeId,
          year: 2026,
          allocatedDays: 20,
        },
        userId
      );
      expect(allocated.leaveTypeId).toBe(leaveTypeId);

      const deletedType = await service.deleteLeaveType(
        orgId,
        leaveTypeId,
        userId
      );
      expect(deletedType.deleted).toBe(true);
    });

    it('validates leave balance and creates PENDING leave request with manager assignment', async () => {
      const service = new LeavesService(
        mockLeavesRepo,
        mockEmployeesRepo,
        mockFeatures
      );

      const createdReq = await service.requestLeave(orgId, userId, {
        leaveTypeId,
        startDate: '2026-06-18',
        endDate: '2026-06-19',
        reason: 'Family trip',
      });

      expect(createdReq.status).toBe('PENDING');
      expect(createdReq.totalDays).toBe(2);
      expect(txMock.leaveBalance.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: leaveBalanceId },
          data: {
            pendingDays: 2,
            availableDays: 14,
          },
        })
      );

      // Insufficient balance check
      mockLeavesRepo.findBalance.mockResolvedValueOnce({
        ...sampleLeaveBalance,
        allocatedDays: 3,
        usedDays: 3,
        pendingDays: 0,
        availableDays: 0,
      });

      await expect(
        service.requestLeave(orgId, userId, {
          leaveTypeId,
          startDate: '2026-06-22',
          endDate: '2026-06-23',
          reason: 'Exceeds balance',
        })
      ).rejects.toThrow(
        expect.objectContaining({
          code: ErrorCode.INSUFFICIENT_LEAVE_BALANCE,
        })
      );
    });

    it('executes transactional leave approval (updates leave_request, leave_balance, attendance_logs as ON_LEAVE, and audit_log)', async () => {
      const service = new LeavesService(
        mockLeavesRepo,
        mockEmployeesRepo,
        mockFeatures
      );

      // Manager employee context matches request.managerId
      mockEmployeesRepo.findByUserAndOrganization.mockResolvedValueOnce(
        createMockEmployee({
          id: managerEmpId,
          userId: managerUserId,
          employeeCode: 'EMP-000002',
        })
      );

      const approved = await service.approveLeave(
        orgId,
        leaveRequestId,
        managerUserId,
        [SystemRole.PROJECT_MANAGER],
        { reviewComment: 'Approved by reporting manager' }
      );

      expect(approved.status).toBe('APPROVED');
      expect(txMock.leaveRequest.update).toHaveBeenCalled();
      expect(txMock.leaveBalance.update).toHaveBeenCalled();
      // 2 days (June 18 & June 19) -> 2 attendanceLog.upsert calls with status ON_LEAVE
      expect(txMock.attendanceLog.upsert).toHaveBeenCalledTimes(2);
      expect(txMock.auditLog.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            action: 'LEAVE_APPROVED',
            resource: 'leave_requests',
            resourceId: leaveRequestId,
          }),
        })
      );
    });

    it('blocks unauthorized manager from approving another team member leave', async () => {
      const service = new LeavesService(
        mockLeavesRepo,
        mockEmployeesRepo,
        mockFeatures
      );

      // Different manager who is neither the assigned manager nor HR/Owner
      mockEmployeesRepo.findByUserAndOrganization.mockResolvedValueOnce(
        createMockEmployee({
          id: 'other-manager-emp-id',
          userId: 'other-manager-user-id',
          employeeCode: 'EMP-000099',
        })
      );

      await expect(
        service.approveLeave(
          orgId,
          leaveRequestId,
          'other-manager-user-id',
          [SystemRole.PROJECT_MANAGER],
          { reviewComment: 'Trying to approve' }
        )
      ).rejects.toThrow(ForbiddenError);
    });

    it('rejects and cancels leave requests while restoring balances', async () => {
      const service = new LeavesService(
        mockLeavesRepo,
        mockEmployeesRepo,
        mockFeatures
      );

      txMock.leaveRequest.update.mockResolvedValueOnce(
        createSampleLeaveRequest({
          status: 'REJECTED',
          reviewComment: 'Critical sprint release',
        })
      );

      const rejected = await service.rejectLeave(
        orgId,
        leaveRequestId,
        managerUserId,
        [SystemRole.HR_MANAGER],
        { reviewComment: 'Critical sprint release' }
      );
      expect(rejected.status).toBe('REJECTED');
      expect(txMock.auditLog.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            action: 'LEAVE_REJECTED',
          }),
        })
      );

      // Cancel PENDING leave request
      txMock.leaveRequest.update.mockResolvedValueOnce(
        createSampleLeaveRequest({
          status: 'CANCELLED',
        })
      );

      const cancelled = await service.cancelLeave(
        orgId,
        leaveRequestId,
        userId,
        { reviewComment: 'Trip postponed' }
      );
      expect(cancelled.status).toBe('CANCELLED');
      expect(txMock.auditLog.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            action: 'LEAVE_CANCELLED',
          }),
        })
      );

      // Calendar & History & List
      const cal = await service.getLeaveCalendar(
        orgId,
        '2026-06-01',
        '2026-06-30'
      );
      expect(cal.entries).toHaveLength(1);

      const history = await service.getEmployeeLeaveHistory(orgId, empId, {
        page: 1,
        limit: 20,
      });
      expect(history.items).toHaveLength(1);

      const singleReq = await service.getLeaveRequestById(
        orgId,
        leaveRequestId
      );
      expect(singleReq.id).toBe(leaveRequestId);
    });
  });
});
