import { Holiday } from '@prisma/client';
import { NotFoundError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditLogger } from '../../core/logger/logger';
import { FeatureFlagKey } from '../features/features.constants';
import { featuresService, FeaturesService } from '../features/features.service';
import { HolidaysRepository, holidaysRepository } from './holidays.repository';
import {
  CreateHolidayDto,
  HolidayCalendarMonthDto,
  HolidayCalendarResponseDto,
  HolidayResponseDto,
  ListHolidaysQueryDto,
  PaginatedHolidaysResponseDto,
  UpdateHolidayDto,
} from './holidays.types';

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export class HolidaysService {
  constructor(
    private readonly repository: HolidaysRepository = holidaysRepository,
    private readonly features: FeaturesService = featuresService
  ) {}

  private normalizeUtcDate(input: string | Date): Date {
    const d = new Date(input);
    const yyyy = d.getUTCFullYear();
    const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(d.getUTCDate()).padStart(2, '0');
    return new Date(`${yyyy}-${mm}-${dd}T00:00:00.000Z`);
  }

  private mapHolidayResponse(holiday: Holiday): HolidayResponseDto {
    return {
      id: holiday.id,
      organizationId: holiday.organizationId,
      name: holiday.name,
      date: holiday.date,
      holidayType: holiday.holidayType,
      isOptional: holiday.isOptional,
      description: holiday.description,
      createdAt: holiday.createdAt,
      updatedAt: holiday.updatedAt,
    };
  }

  public async listHolidays(
    organizationId: string,
    query: ListHolidaysQueryDto
  ): Promise<PaginatedHolidaysResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const sortBy = query.sortBy ?? 'date';
    const sortOrder = query.sortOrder ?? 'asc';

    const { holidays, total } = await this.repository.findAllByOrganization({
      organizationId,
      page,
      limit,
      year: query.year,
      holidayType: query.holidayType,
      isOptional: query.isOptional,
      search: query.search,
      sortBy,
      sortOrder,
    });

    return {
      items: holidays.map((h) => this.mapHolidayResponse(h)),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  public async getHolidayById(
    organizationId: string,
    holidayId: string
  ): Promise<HolidayResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const holiday = await this.repository.findByIdAndOrganization(
      holidayId,
      organizationId
    );
    if (!holiday) {
      throw new NotFoundError(
        'Holiday not found in organization',
        ErrorCode.HOLIDAY_NOT_FOUND
      );
    }

    return this.mapHolidayResponse(holiday);
  }

  public async createHoliday(
    organizationId: string,
    dto: CreateHolidayDto,
    actorId: string
  ): Promise<HolidayResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const normalizedDate = this.normalizeUtcDate(dto.date);
    const holidayType = dto.holidayType ?? 'NATIONAL';
    const isOptional =
      dto.isOptional !== undefined
        ? dto.isOptional
        : holidayType === 'OPTIONAL';

    const created = await this.repository.create({
      organizationId,
      name: dto.name,
      date: normalizedDate,
      holidayType,
      isOptional,
      description: dto.description,
    });

    auditLogger.info('Holiday created', {
      action: 'HOLIDAY_CREATED',
      organizationId,
      actorId,
      holidayId: created.id,
      name: created.name,
      date: created.date.toISOString(),
    });

    return this.mapHolidayResponse(created);
  }

  public async updateHoliday(
    organizationId: string,
    holidayId: string,
    dto: UpdateHolidayDto,
    actorId: string
  ): Promise<HolidayResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const existing = await this.repository.findByIdAndOrganization(
      holidayId,
      organizationId
    );
    if (!existing) {
      throw new NotFoundError(
        'Holiday not found in organization',
        ErrorCode.HOLIDAY_NOT_FOUND
      );
    }

    const updated = await this.repository.update(holidayId, {
      name: dto.name,
      date: dto.date ? this.normalizeUtcDate(dto.date) : undefined,
      holidayType: dto.holidayType,
      isOptional: dto.isOptional,
      description: dto.description,
    });

    auditLogger.info('Holiday updated', {
      action: 'HOLIDAY_UPDATED',
      organizationId,
      actorId,
      holidayId,
      updatedFields: Object.keys(dto),
    });

    return this.mapHolidayResponse(updated);
  }

  public async deleteHoliday(
    organizationId: string,
    holidayId: string,
    actorId: string
  ): Promise<{ deleted: boolean }> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const existing = await this.repository.findByIdAndOrganization(
      holidayId,
      organizationId
    );
    if (!existing) {
      throw new NotFoundError(
        'Holiday not found in organization',
        ErrorCode.HOLIDAY_NOT_FOUND
      );
    }

    await this.repository.delete(holidayId);

    auditLogger.info('Holiday deleted', {
      action: 'HOLIDAY_DELETED',
      organizationId,
      actorId,
      holidayId,
      name: existing.name,
    });

    return { deleted: true };
  }

  public async getHolidayCalendar(
    organizationId: string,
    year?: number
  ): Promise<HolidayCalendarResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const targetYear = year ?? new Date().getUTCFullYear();
    const startDate = new Date(`${targetYear}-01-01T00:00:00.000Z`);
    const endDate = new Date(`${targetYear}-12-31T23:59:59.999Z`);

    const holidays = await this.repository.findHolidaysInDateRange(
      organizationId,
      startDate,
      endDate
    );

    const months: HolidayCalendarMonthDto[] = MONTH_NAMES.map((name, idx) => ({
      month: idx + 1,
      monthName: name,
      holidays: [],
    }));

    let mandatoryCount = 0;
    let optionalCount = 0;

    for (const h of holidays) {
      const monthIndex = h.date.getUTCMonth();
      months[monthIndex].holidays.push(this.mapHolidayResponse(h));
      if (h.isOptional) {
        optionalCount += 1;
      } else {
        mandatoryCount += 1;
      }
    }

    return {
      organizationId,
      year: targetYear,
      totalHolidays: holidays.length,
      mandatoryCount,
      optionalCount,
      months,
    };
  }
}

export const holidaysService = new HolidaysService();
