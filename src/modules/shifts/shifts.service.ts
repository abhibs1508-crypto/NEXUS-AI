import {
  BadRequestError,
  ConflictError,
  NotFoundError,
} from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditLogger } from '../../core/logger/logger';
import { FeatureFlagKey } from '../features/features.constants';
import { featuresService, FeaturesService } from '../features/features.service';
import {
  ShiftsRepository,
  shiftsRepository,
  ShiftWithCounts,
} from './shifts.repository';
import {
  CreateShiftDto,
  ListShiftsQueryDto,
  PaginatedShiftsResponseDto,
  ShiftResponseDto,
  ShiftUtilizationReportDto,
  UpdateShiftDto,
} from './shifts.types';

export class ShiftsService {
  constructor(
    private readonly repository: ShiftsRepository = shiftsRepository,
    private readonly features: FeaturesService = featuresService
  ) {}

  private mapShiftResponse(shift: ShiftWithCounts): ShiftResponseDto {
    const workingDaysArray = Array.isArray(shift.workingDays)
      ? (shift.workingDays as string[])
      : ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'];

    return {
      id: shift.id,
      organizationId: shift.organizationId,
      name: shift.name,
      description: shift.description,
      startTime: shift.startTime,
      endTime: shift.endTime,
      graceMinutes: shift.graceMinutes,
      workingDays: workingDaysArray,
      isDefault: shift.isDefault,
      isActive: shift.isActive,
      counts: {
        employees: shift._count.employees,
        attendanceLogs: shift._count.attendanceLogs,
      },
      createdAt: shift.createdAt,
      updatedAt: shift.updatedAt,
    };
  }

  public async listShifts(
    organizationId: string,
    query: ListShiftsQueryDto
  ): Promise<PaginatedShiftsResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const sortBy = query.sortBy ?? 'name';
    const sortOrder = query.sortOrder ?? 'asc';

    const { shifts, total } = await this.repository.findAllByOrganization({
      organizationId,
      page,
      limit,
      search: query.search,
      isActive: query.isActive,
      isDefault: query.isDefault,
      sortBy,
      sortOrder,
    });

    return {
      items: shifts.map((s) => this.mapShiftResponse(s)),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  public async getShiftById(
    organizationId: string,
    shiftId: string
  ): Promise<ShiftResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const shift = await this.repository.findByIdAndOrganization(
      shiftId,
      organizationId
    );
    if (!shift) {
      throw new NotFoundError(
        'Shift not found in organization',
        ErrorCode.SHIFT_NOT_FOUND
      );
    }

    return this.mapShiftResponse(shift);
  }

  public async createShift(
    organizationId: string,
    dto: CreateShiftDto,
    actorId: string
  ): Promise<ShiftResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const existing = await this.repository.findByNameAndOrganization(
      dto.name,
      organizationId
    );
    if (existing) {
      throw new ConflictError(
        `Shift '${dto.name}' already exists in this organization`,
        ErrorCode.SHIFT_ALREADY_EXISTS
      );
    }

    const isDefault = dto.isDefault ?? false;
    if (isDefault) {
      await this.repository.unsetDefaultShifts(organizationId);
    }

    const created = await this.repository.create({
      organizationId,
      name: dto.name,
      description: dto.description,
      startTime: dto.startTime,
      endTime: dto.endTime,
      graceMinutes: dto.graceMinutes ?? 15,
      workingDays: dto.workingDays ?? [
        'MONDAY',
        'TUESDAY',
        'WEDNESDAY',
        'THURSDAY',
        'FRIDAY',
      ],
      isDefault,
      isActive: dto.isActive ?? true,
    });

    auditLogger.info('Shift created', {
      action: 'SHIFT_CREATED',
      organizationId,
      actorId,
      shiftId: created.id,
      name: created.name,
    });

    return this.mapShiftResponse(created);
  }

  public async updateShift(
    organizationId: string,
    shiftId: string,
    dto: UpdateShiftDto,
    actorId: string
  ): Promise<ShiftResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const existing = await this.repository.findByIdAndOrganization(
      shiftId,
      organizationId
    );
    if (!existing) {
      throw new NotFoundError(
        'Shift not found in organization',
        ErrorCode.SHIFT_NOT_FOUND
      );
    }

    if (dto.name && dto.name !== existing.name) {
      const duplicate = await this.repository.findByNameAndOrganization(
        dto.name,
        organizationId
      );
      if (duplicate && duplicate.id !== shiftId) {
        throw new ConflictError(
          `Shift '${dto.name}' already exists in this organization`,
          ErrorCode.SHIFT_ALREADY_EXISTS
        );
      }
    }

    if (dto.isDefault === true) {
      await this.repository.unsetDefaultShifts(organizationId, shiftId);
    }

    const updated = await this.repository.update(shiftId, {
      name: dto.name,
      description: dto.description,
      startTime: dto.startTime,
      endTime: dto.endTime,
      graceMinutes: dto.graceMinutes,
      workingDays: dto.workingDays,
      isDefault: dto.isDefault,
      isActive: dto.isActive,
    });

    auditLogger.info('Shift updated', {
      action: 'SHIFT_UPDATED',
      organizationId,
      actorId,
      shiftId,
      updatedFields: Object.keys(dto),
    });

    return this.mapShiftResponse(updated);
  }

  public async deleteShift(
    organizationId: string,
    shiftId: string,
    actorId: string
  ): Promise<{ deleted: boolean }> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const existing = await this.repository.findByIdAndOrganization(
      shiftId,
      organizationId
    );
    if (!existing) {
      throw new NotFoundError(
        'Shift not found in organization',
        ErrorCode.SHIFT_NOT_FOUND
      );
    }

    if (existing._count.employees > 0) {
      throw new BadRequestError(
        'Cannot delete a shift that has assigned employees',
        ErrorCode.BAD_REQUEST
      );
    }

    await this.repository.delete(shiftId);

    auditLogger.info('Shift deleted', {
      action: 'SHIFT_DELETED',
      organizationId,
      actorId,
      shiftId,
      name: existing.name,
    });

    return { deleted: true };
  }

  public async getShiftUtilizationReport(
    organizationId: string
  ): Promise<ShiftUtilizationReportDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const stats = await this.repository.getShiftUtilizationStats(organizationId);

    return {
      organizationId,
      generatedAt: new Date(),
      shifts: stats.map((item) => ({
        shiftId: item.shift.id,
        shiftName: item.shift.name,
        startTime: item.shift.startTime,
        endTime: item.shift.endTime,
        isDefault: item.shift.isDefault,
        isActive: item.shift.isActive,
        assignedEmployeesCount: item.shift._count.employees,
        totalAttendanceRecords: item.shift._count.attendanceLogs,
        averageWorkMinutes: item.avgWorkMinutes,
        averageLateMinutes: item.avgLateMinutes,
        totalOvertimeMinutes: item.totalOvertimeMinutes,
      })),
    };
  }
}

export const shiftsService = new ShiftsService();
