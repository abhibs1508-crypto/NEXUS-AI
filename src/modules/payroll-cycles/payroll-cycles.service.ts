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
  PayrollCyclesRepository,
  payrollCyclesRepository,
  PayrollCycleWithCount,
} from './payroll-cycles.repository';
import {
  CreatePayrollCycleDto,
  ListPayrollCyclesQueryDto,
  PaginatedPayrollCyclesResponseDto,
  PayrollCycleResponseDto,
  UpdatePayrollCycleDto,
} from './payroll-cycles.types';

export class PayrollCyclesService {
  constructor(
    private readonly repository: PayrollCyclesRepository = payrollCyclesRepository,
    private readonly features: FeaturesService = featuresService
  ) {}

  private async assertPayrollFeaturesEnabled(organizationId: string): Promise<void> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.PAYROLL);
  }

  private mapResponse(cycle: PayrollCycleWithCount): PayrollCycleResponseDto {
    return {
      id: cycle.id,
      organizationId: cycle.organizationId,
      name: cycle.name,
      month: cycle.month,
      year: cycle.year,
      startDate: cycle.startDate,
      endDate: cycle.endDate,
      status: cycle.status,
      processedAt: cycle.processedAt,
      counts: {
        payrollRuns: cycle._count.payrollRuns,
      },
      createdAt: cycle.createdAt,
      updatedAt: cycle.updatedAt,
    };
  }

  public async listCycles(
    organizationId: string,
    query: ListPayrollCyclesQueryDto
  ): Promise<PaginatedPayrollCyclesResponseDto> {
    await this.assertPayrollFeaturesEnabled(organizationId);

    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const { cycles, total } = await this.repository.findAllByOrganization({
      organizationId,
      page,
      limit,
      year: query.year,
      status: query.status,
    });

    return {
      items: cycles.map((c) => this.mapResponse(c)),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  public async getCycleById(
    organizationId: string,
    cycleId: string
  ): Promise<PayrollCycleResponseDto> {
    await this.assertPayrollFeaturesEnabled(organizationId);

    const cycle = await this.repository.findByIdAndOrganization(
      cycleId,
      organizationId
    );
    if (!cycle) {
      throw new NotFoundError(
        'Payroll cycle not found in organization',
        ErrorCode.PAYROLL_CYCLE_NOT_FOUND
      );
    }

    return this.mapResponse(cycle);
  }

  public async createCycle(
    organizationId: string,
    dto: CreatePayrollCycleDto,
    actorId: string
  ): Promise<PayrollCycleResponseDto> {
    await this.assertPayrollFeaturesEnabled(organizationId);

    const startDate = new Date(dto.startDate);
    const endDate = new Date(dto.endDate);
    if (startDate > endDate) {
      throw new BadRequestError(
        'startDate must be before or equal to endDate',
        ErrorCode.BAD_REQUEST
      );
    }

    const existing = await this.repository.findByMonthYear(
      organizationId,
      dto.month,
      dto.year
    );
    if (existing) {
      throw new ConflictError(
        `Payroll cycle for ${dto.month}/${dto.year} already exists in this organization`,
        ErrorCode.PAYROLL_CYCLE_ALREADY_EXISTS
      );
    }

    const created = await this.repository.create({
      organizationId,
      name: dto.name.trim(),
      month: dto.month,
      year: dto.year,
      startDate,
      endDate,
      status: 'DRAFT',
    });

    auditLogger.info('Payroll cycle created', {
      action: 'PAYROLL_CYCLE_CREATED',
      organizationId,
      actorId,
      cycleId: created.id,
      month: created.month,
      year: created.year,
    });

    return this.mapResponse(created);
  }

  public async updateCycle(
    organizationId: string,
    cycleId: string,
    dto: UpdatePayrollCycleDto,
    actorId: string
  ): Promise<PayrollCycleResponseDto> {
    await this.assertPayrollFeaturesEnabled(organizationId);

    const existing = await this.repository.findByIdAndOrganization(
      cycleId,
      organizationId
    );
    if (!existing) {
      throw new NotFoundError(
        'Payroll cycle not found in organization',
        ErrorCode.PAYROLL_CYCLE_NOT_FOUND
      );
    }

    if (existing.status === 'LOCKED') {
      throw new BadRequestError(
        'Payroll cycle is LOCKED and cannot be modified',
        ErrorCode.PAYROLL_CYCLE_LOCKED
      );
    }

    const startDate = dto.startDate ? new Date(dto.startDate) : existing.startDate;
    const endDate = dto.endDate ? new Date(dto.endDate) : existing.endDate;

    if (startDate > endDate) {
      throw new BadRequestError(
        'startDate must be before or equal to endDate',
        ErrorCode.BAD_REQUEST
      );
    }

    const updated = await this.repository.update(cycleId, {
      ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
      ...(dto.startDate !== undefined ? { startDate } : {}),
      ...(dto.endDate !== undefined ? { endDate } : {}),
      ...(dto.status !== undefined ? { status: dto.status } : {}),
    });

    auditLogger.info('Payroll cycle updated', {
      action: 'PAYROLL_CYCLE_UPDATED',
      organizationId,
      actorId,
      cycleId,
    });

    return this.mapResponse(updated);
  }
}

export const payrollCyclesService = new PayrollCyclesService();
