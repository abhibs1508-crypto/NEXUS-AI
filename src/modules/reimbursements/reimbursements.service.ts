import { WorkflowStatus } from '@prisma/client';
import { workflowApprovalEngine } from '../workflow-engines/workflow-approval.engine';
import {
  BadRequestError,
  NotFoundError,
} from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditLogger } from '../../core/logger/logger';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { FeatureFlagKey } from '../features/features.constants';
import { featuresService, FeaturesService } from '../features/features.service';
import {
  ReimbursementsRepository,
  reimbursementsRepository,
  ReimbursementWithEmployee,
} from './reimbursements.repository';
import {
  CreateReimbursementDto,
  ListReimbursementsQueryDto,
  PaginatedReimbursementsResponseDto,
  ReimbursementResponseDto,
  ReviewReimbursementDto,
} from './reimbursements.types';

export class ReimbursementsService {
  constructor(
    private readonly repository: ReimbursementsRepository = reimbursementsRepository,
    private readonly features: FeaturesService = featuresService
  ) {}

  private async assertPayrollFeaturesEnabled(organizationId: string): Promise<void> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.PAYROLL);
  }

  private mapItem(r: ReimbursementWithEmployee): ReimbursementResponseDto {
    return {
      id: r.id,
      organizationId: r.organizationId,
      employeeId: r.employeeId,
      employeeCode: r.employee.employeeCode,
      employeeName: `${r.employee.user.firstName} ${r.employee.user.lastName}`,
      departmentName: r.employee.department?.name,
      title: r.title,
      category: r.category,
      amount: r.amount,
      receiptUrl: r.receiptUrl,
      reason: r.reason,
      status: r.status,
      approvedById: r.approvedById,
      reviewComment: r.reviewComment,
      reviewedAt: r.reviewedAt,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
    };
  }

  public async requestReimbursement(
    organizationId: string,
    userId: string,
    dto: CreateReimbursementDto
  ): Promise<ReimbursementResponseDto> {
    await this.assertPayrollFeaturesEnabled(organizationId);

    let employeeId = dto.employeeId;
    if (!employeeId) {
      const selfEmployee = await this.repository.findEmployeeByUserId(
        userId,
        organizationId
      );
      if (!selfEmployee) {
        throw new NotFoundError(
          'No employee profile linked to current user',
          ErrorCode.EMPLOYEE_NOT_FOUND
        );
      }
      employeeId = selfEmployee.id;
    } else {
      const employee = await this.repository.findEmployeeById(
        employeeId,
        organizationId
      );
      if (!employee) {
        throw new NotFoundError(
          'Employee not found in organization',
          ErrorCode.EMPLOYEE_NOT_FOUND
        );
      }
    }

    const created = await this.repository.create({
      organizationId,
      employeeId,
      title: dto.title.trim(),
      category: dto.category.trim(),
      amount: dto.amount,
      receiptUrl: dto.receiptUrl ?? null,
      reason: dto.reason ?? null,
    });

    auditLogger.info('Reimbursement requested', {
      action: 'REIMBURSEMENT_REQUESTED',
      organizationId,
      actorId: userId,
      reimbursementId: created.id,
      employeeId,
      amount: created.amount,
    });

    return this.mapItem(created);
  }

  public async listReimbursements(
    organizationId: string,
    userId: string,
    permissions: string[],
    query: ListReimbursementsQueryDto
  ): Promise<PaginatedReimbursementsResponseDto> {
    await this.assertPayrollFeaturesEnabled(organizationId);

    let filterEmployeeId = query.employeeId;
    const canApprove = permissions.includes(SystemPermission.REIMBURSEMENT_APPROVE);

    if (!canApprove && !filterEmployeeId) {
      const selfEmp = await this.repository.findEmployeeByUserId(
        userId,
        organizationId
      );
      filterEmployeeId = selfEmp ? selfEmp.id : undefined;
    }

    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const { items, total } = await this.repository.findAllByOrganization({
      organizationId,
      page,
      limit,
      employeeId: filterEmployeeId,
      status: query.status,
      category: query.category,
    });

    return {
      items: items.map((r) => this.mapItem(r)),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  public async approveReimbursement(
    organizationId: string,
    reimbursementId: string,
    actorId: string,
    dto: ReviewReimbursementDto
  ): Promise<ReimbursementResponseDto> {
    await this.assertPayrollFeaturesEnabled(organizationId);

    const existing = await this.repository.findByIdAndOrganization(
      reimbursementId,
      organizationId
    );
    if (!existing) {
      throw new NotFoundError(
        'Reimbursement request not found in organization',
        ErrorCode.REIMBURSEMENT_NOT_FOUND
      );
    }

    const transitionCheck = workflowApprovalEngine.validateTransition(
      existing.status as unknown as WorkflowStatus,
      WorkflowStatus.APPROVED
    );
    if (!transitionCheck.isValid || existing.status !== 'PENDING') {
      throw new BadRequestError(
        `Cannot approve reimbursement in status '${existing.status}'. Only PENDING reimbursements can be approved.`,
        ErrorCode.INVALID_REIMBURSEMENT_STATUS_TRANSITION
      );
    }

    const updated = await this.repository.updateStatus(reimbursementId, {
      status: 'APPROVED',
      approvedById: actorId,
      reviewComment: dto.reviewComment ?? null,
      reviewedAt: new Date(),
    });

    auditLogger.info('Reimbursement approved', {
      action: 'REIMBURSEMENT_APPROVED',
      organizationId,
      actorId,
      reimbursementId,
      amount: updated.amount,
    });

    return this.mapItem(updated);
  }

  public async rejectReimbursement(
    organizationId: string,
    reimbursementId: string,
    actorId: string,
    dto: ReviewReimbursementDto
  ): Promise<ReimbursementResponseDto> {
    await this.assertPayrollFeaturesEnabled(organizationId);

    const existing = await this.repository.findByIdAndOrganization(
      reimbursementId,
      organizationId
    );
    if (!existing) {
      throw new NotFoundError(
        'Reimbursement request not found in organization',
        ErrorCode.REIMBURSEMENT_NOT_FOUND
      );
    }

    const transitionCheck = workflowApprovalEngine.validateTransition(
      existing.status as unknown as WorkflowStatus,
      WorkflowStatus.REJECTED
    );
    if (!transitionCheck.isValid || existing.status !== 'PENDING') {
      throw new BadRequestError(
        `Cannot reject reimbursement in status '${existing.status}'. Only PENDING reimbursements can be rejected.`,
        ErrorCode.INVALID_REIMBURSEMENT_STATUS_TRANSITION
      );
    }

    const updated = await this.repository.updateStatus(reimbursementId, {
      status: 'REJECTED',
      approvedById: actorId,
      reviewComment: dto.reviewComment ?? null,
      reviewedAt: new Date(),
    });

    auditLogger.info('Reimbursement rejected', {
      action: 'REIMBURSEMENT_REJECTED',
      organizationId,
      actorId,
      reimbursementId,
    });

    return this.mapItem(updated);
  }
}

export const reimbursementsService = new ReimbursementsService();
