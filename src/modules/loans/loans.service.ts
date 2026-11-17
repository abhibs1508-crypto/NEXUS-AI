import {
  BadRequestError,
  NotFoundError,
} from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditLogger } from '../../core/logger/logger';
import { FeatureFlagKey } from '../features/features.constants';
import { featuresService, FeaturesService } from '../features/features.service';
import {
  EmployeeLoanWithEmployee,
  LoansRepository,
  loansRepository,
} from './loans.repository';
import {
  CreateEmployeeLoanDto,
  EmployeeLoanResponseDto,
  ListEmployeeLoansQueryDto,
  PaginatedEmployeeLoansResponseDto,
  UpdateEmployeeLoanDto,
} from './loans.types';

export class LoansService {
  constructor(
    private readonly repository: LoansRepository = loansRepository,
    private readonly features: FeaturesService = featuresService
  ) {}

  private async assertPayrollFeaturesEnabled(organizationId: string): Promise<void> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.PAYROLL);
  }

  private mapItem(l: EmployeeLoanWithEmployee): EmployeeLoanResponseDto {
    return {
      id: l.id,
      organizationId: l.organizationId,
      employeeId: l.employeeId,
      employeeCode: l.employee.employeeCode,
      employeeName: `${l.employee.user.firstName} ${l.employee.user.lastName}`,
      departmentName: l.employee.department?.name,
      title: l.title,
      principalAmount: l.principalAmount,
      interestPercentage: l.interestPercentage,
      monthlyDeduction: l.monthlyDeduction,
      remainingAmount: l.remainingAmount,
      startDate: l.startDate,
      endDate: l.endDate,
      status: l.status,
      createdAt: l.createdAt,
      updatedAt: l.updatedAt,
    };
  }

  public async createLoan(
    organizationId: string,
    dto: CreateEmployeeLoanDto,
    actorId: string
  ): Promise<EmployeeLoanResponseDto> {
    await this.assertPayrollFeaturesEnabled(organizationId);

    const employee = await this.repository.findEmployeeById(
      dto.employeeId,
      organizationId
    );
    if (!employee) {
      throw new NotFoundError(
        'Employee not found in organization',
        ErrorCode.EMPLOYEE_NOT_FOUND
      );
    }

    const interestRate = dto.interestPercentage ?? 0;
    const totalRepayable =
      Math.round(
        (dto.principalAmount + (dto.principalAmount * interestRate) / 100) * 100
      ) / 100;

    const created = await this.repository.create({
      organizationId,
      employeeId: dto.employeeId,
      title: dto.title.trim(),
      principalAmount: dto.principalAmount,
      interestPercentage: interestRate,
      monthlyDeduction: dto.monthlyDeduction,
      remainingAmount: totalRepayable,
      startDate: new Date(dto.startDate),
      endDate: dto.endDate ? new Date(dto.endDate) : null,
    });

    auditLogger.info('Employee loan created', {
      action: 'LOAN_CREATED',
      organizationId,
      actorId,
      loanId: created.id,
      employeeId: created.employeeId,
      principalAmount: created.principalAmount,
    });

    return this.mapItem(created);
  }

  public async listLoans(
    organizationId: string,
    query: ListEmployeeLoansQueryDto
  ): Promise<PaginatedEmployeeLoansResponseDto> {
    await this.assertPayrollFeaturesEnabled(organizationId);

    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const { items, total } = await this.repository.findAllByOrganization({
      organizationId,
      page,
      limit,
      employeeId: query.employeeId,
      status: query.status,
    });

    return {
      items: items.map((l) => this.mapItem(l)),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  public async updateLoan(
    organizationId: string,
    loanId: string,
    dto: UpdateEmployeeLoanDto,
    actorId: string
  ): Promise<EmployeeLoanResponseDto> {
    await this.assertPayrollFeaturesEnabled(organizationId);

    const existing = await this.repository.findByIdAndOrganization(
      loanId,
      organizationId
    );
    if (!existing) {
      throw new NotFoundError(
        'Employee loan not found in organization',
        ErrorCode.LOAN_NOT_FOUND
      );
    }

    if (existing.status === 'COMPLETED' || existing.status === 'CANCELLED') {
      throw new BadRequestError(
        `Cannot modify a loan with status '${existing.status}'`,
        ErrorCode.INVALID_LOAN_STATUS_TRANSITION
      );
    }

    let nextStatus = dto.status ?? existing.status;
    let nextRemaining = dto.remainingAmount ?? existing.remainingAmount;

    if (nextRemaining <= 0) {
      nextRemaining = 0;
      nextStatus = 'COMPLETED';
    }

    const updated = await this.repository.update(loanId, {
      ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
      ...(dto.monthlyDeduction !== undefined
        ? { monthlyDeduction: dto.monthlyDeduction }
        : {}),
      remainingAmount: nextRemaining,
      status: nextStatus,
      ...(dto.endDate !== undefined
        ? { endDate: dto.endDate ? new Date(dto.endDate) : null }
        : {}),
    });

    const isClosed = nextStatus === 'COMPLETED' && existing.status !== 'COMPLETED';
    auditLogger.info(isClosed ? 'Loan closed' : 'Loan updated', {
      action: isClosed ? 'LOAN_CLOSED' : 'LOAN_UPDATED',
      organizationId,
      actorId,
      loanId,
      newStatus: nextStatus,
      remainingAmount: nextRemaining,
    });

    return this.mapItem(updated);
  }
}

export const loansService = new LoansService();
