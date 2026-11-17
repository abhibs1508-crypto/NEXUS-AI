import { LeaveType, Prisma, WorkflowStatus } from '@prisma/client';
import { workflowApprovalEngine } from '../workflow-engines/workflow-approval.engine';
import { prisma } from '../../config/database';
import { getRequestId } from '../../core/context/request-context';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditLogger } from '../../core/logger/logger';
import { SystemRole } from '../../core/rbac/rbac.constants';
import { AuditAction } from '../audit/audit.types';
import {
  EmployeesRepository,
  employeesRepository,
} from '../employees/employees.repository';
import { FeatureFlagKey } from '../features/features.constants';
import { featuresService, FeaturesService } from '../features/features.service';
import {
  LeaveBalanceWithRelations,
  leaveRequestInclude,
  LeaveRequestWithRelations,
  LeavesRepository,
  leavesRepository,
} from './leaves.repository';
import {
  AllocateLeaveBalanceDto,
  CreateLeaveRequestDto,
  CreateLeaveTypeDto,
  LeaveBalanceResponseDto,
  LeaveBalanceSummaryResponseDto,
  LeaveCalendarResponseDto,
  LeaveRequestResponseDto,
  LeaveTypeResponseDto,
  ListLeaveRequestsQueryDto,
  PaginatedLeaveRequestsResponseDto,
  ReviewLeaveRequestDto,
  UpdateLeaveTypeDto,
} from './leaves.types';

export class LeavesService {
  constructor(
    private readonly repository: LeavesRepository = leavesRepository,
    private readonly employeesRepo: EmployeesRepository = employeesRepository,
    private readonly features: FeaturesService = featuresService
  ) {}

  private normalizeUtcDate(input: string | Date): Date {
    const d = new Date(input);
    const yyyy = d.getUTCFullYear();
    const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(d.getUTCDate()).padStart(2, '0');
    return new Date(`${yyyy}-${mm}-${dd}T00:00:00.000Z`);
  }

  private mapLeaveTypeResponse(lt: LeaveType): LeaveTypeResponseDto {
    return {
      id: lt.id,
      organizationId: lt.organizationId,
      name: lt.name,
      code: lt.code,
      description: lt.description,
      annualQuota: lt.annualQuota,
      isPaid: lt.isPaid,
      carryForwardAllowed: lt.carryForwardAllowed,
      isActive: lt.isActive,
      createdAt: lt.createdAt,
      updatedAt: lt.updatedAt,
    };
  }

  private mapLeaveBalanceResponse(
    lb: LeaveBalanceWithRelations
  ): LeaveBalanceResponseDto {
    return {
      id: lb.id,
      organizationId: lb.organizationId,
      employeeId: lb.employeeId,
      leaveTypeId: lb.leaveTypeId,
      year: lb.year,
      allocatedDays: lb.allocatedDays,
      usedDays: lb.usedDays,
      pendingDays: lb.pendingDays,
      availableDays: lb.availableDays,
      leaveType: lb.leaveType,
      createdAt: lb.createdAt,
      updatedAt: lb.updatedAt,
    };
  }

  private mapLeaveRequestResponse(
    lr: LeaveRequestWithRelations
  ): LeaveRequestResponseDto {
    return {
      id: lr.id,
      organizationId: lr.organizationId,
      employeeId: lr.employeeId,
      leaveTypeId: lr.leaveTypeId,
      managerId: lr.managerId,
      startDate: lr.startDate,
      endDate: lr.endDate,
      totalDays: lr.totalDays,
      reason: lr.reason,
      status: lr.status,
      approvedById: lr.approvedById,
      reviewComment: lr.reviewComment,
      reviewedAt: lr.reviewedAt,
      employee: {
        id: lr.employee.id,
        employeeCode: lr.employee.employeeCode,
        firstName: lr.employee.user.firstName,
        lastName: lr.employee.user.lastName,
      },
      leaveType: lr.leaveType,
      manager: lr.manager
        ? {
            id: lr.manager.id,
            employeeCode: lr.manager.employeeCode,
            firstName: lr.manager.user.firstName,
            lastName: lr.manager.user.lastName,
          }
        : null,
      createdAt: lr.createdAt,
      updatedAt: lr.updatedAt,
    };
  }

  // ==========================================================================
  // Leave Types CRUD
  // ==========================================================================
  public async listLeaveTypes(
    organizationId: string
  ): Promise<LeaveTypeResponseDto[]> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);
    const types = await this.repository.findAllLeaveTypes(organizationId);
    return types.map((t) => this.mapLeaveTypeResponse(t));
  }

  public async createLeaveType(
    organizationId: string,
    dto: CreateLeaveTypeDto,
    actorId: string
  ): Promise<LeaveTypeResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const code = dto.code.toUpperCase();
    const existing = await this.repository.findLeaveTypeByCode(
      code,
      organizationId
    );
    if (existing) {
      throw new ConflictError(
        `Leave type code '${code}' already exists in this organization`,
        ErrorCode.LEAVE_TYPE_ALREADY_EXISTS
      );
    }

    const created = await this.repository.createLeaveType({
      organizationId,
      name: dto.name,
      code,
      description: dto.description,
      annualQuota: dto.annualQuota ?? 12,
      isPaid: dto.isPaid ?? true,
      carryForwardAllowed: dto.carryForwardAllowed ?? false,
      isActive: dto.isActive ?? true,
    });

    auditLogger.info('Leave type created', {
      action: AuditAction.LEAVE_TYPE_CREATED,
      organizationId,
      actorId,
      leaveTypeId: created.id,
      code: created.code,
    });

    return this.mapLeaveTypeResponse(created);
  }

  public async updateLeaveType(
    organizationId: string,
    leaveTypeId: string,
    dto: UpdateLeaveTypeDto,
    actorId: string
  ): Promise<LeaveTypeResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const existing = await this.repository.findLeaveTypeById(
      leaveTypeId,
      organizationId
    );
    if (!existing) {
      throw new NotFoundError(
        'Leave type not found in organization',
        ErrorCode.LEAVE_TYPE_NOT_FOUND
      );
    }

    const code = dto.code ? dto.code.toUpperCase() : undefined;
    if (code && code !== existing.code) {
      const duplicate = await this.repository.findLeaveTypeByCode(
        code,
        organizationId
      );
      if (duplicate && duplicate.id !== leaveTypeId) {
        throw new ConflictError(
          `Leave type code '${code}' already exists in this organization`,
          ErrorCode.LEAVE_TYPE_ALREADY_EXISTS
        );
      }
    }

    const updated = await this.repository.updateLeaveType(leaveTypeId, {
      name: dto.name,
      code,
      description: dto.description,
      annualQuota: dto.annualQuota,
      isPaid: dto.isPaid,
      carryForwardAllowed: dto.carryForwardAllowed,
      isActive: dto.isActive,
    });

    auditLogger.info('Leave type updated', {
      action: AuditAction.LEAVE_TYPE_UPDATED,
      organizationId,
      actorId,
      leaveTypeId,
    });

    return this.mapLeaveTypeResponse(updated);
  }

  public async deleteLeaveType(
    organizationId: string,
    leaveTypeId: string,
    actorId: string
  ): Promise<{ deleted: boolean }> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const existing = await this.repository.findLeaveTypeById(
      leaveTypeId,
      organizationId
    );
    if (!existing) {
      throw new NotFoundError(
        'Leave type not found in organization',
        ErrorCode.LEAVE_TYPE_NOT_FOUND
      );
    }

    await this.repository.deleteLeaveType(leaveTypeId);

    auditLogger.info('Leave type deleted', {
      action: AuditAction.LEAVE_TYPE_DELETED,
      organizationId,
      actorId,
      leaveTypeId,
    });

    return { deleted: true };
  }

  // ==========================================================================
  // Leave Balances & Summary
  // ==========================================================================
  public async allocateLeaveBalance(
    organizationId: string,
    dto: AllocateLeaveBalanceDto,
    actorId: string
  ): Promise<LeaveBalanceResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const employee = await this.employeesRepo.findByIdAndOrganization(
      dto.employeeId,
      organizationId
    );
    if (!employee) {
      throw new NotFoundError(
        'Employee not found in organization',
        ErrorCode.EMPLOYEE_NOT_FOUND
      );
    }

    const leaveType = await this.repository.findLeaveTypeById(
      dto.leaveTypeId,
      organizationId
    );
    if (!leaveType) {
      throw new NotFoundError(
        'Leave type not found in organization',
        ErrorCode.LEAVE_TYPE_NOT_FOUND
      );
    }

    const year = dto.year ?? new Date().getUTCFullYear();
    const balance = await this.repository.upsertBalance({
      organizationId,
      employeeId: dto.employeeId,
      leaveTypeId: dto.leaveTypeId,
      year,
      allocatedDays: dto.allocatedDays,
    });

    auditLogger.info('Leave balance allocated', {
      action: AuditAction.LEAVE_BALANCE_ALLOCATED,
      organizationId,
      actorId,
      employeeId: dto.employeeId,
      leaveTypeId: dto.leaveTypeId,
      year,
      allocatedDays: dto.allocatedDays,
    });

    return this.mapLeaveBalanceResponse(balance);
  }

  public async getLeaveBalanceSummary(
    organizationId: string,
    employeeId: string,
    year?: number
  ): Promise<LeaveBalanceSummaryResponseDto> {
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

    const targetYear = year ?? new Date().getUTCFullYear();
    const balances = await this.repository.findBalancesByEmployee(
      organizationId,
      employeeId,
      targetYear
    );

    let totalAllocatedDays = 0;
    let totalUsedDays = 0;
    let totalPendingDays = 0;
    let totalAvailableDays = 0;

    for (const b of balances) {
      totalAllocatedDays += b.allocatedDays;
      totalUsedDays += b.usedDays;
      totalPendingDays += b.pendingDays;
      totalAvailableDays += b.availableDays;
    }

    return {
      employeeId,
      year: targetYear,
      totalAllocatedDays,
      totalUsedDays,
      totalPendingDays,
      totalAvailableDays,
      balances: balances.map((b) => this.mapLeaveBalanceResponse(b)),
    };
  }

  public async getMyLeaveBalanceSummary(
    organizationId: string,
    userId: string,
    year?: number
  ): Promise<LeaveBalanceSummaryResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const employee = await this.employeesRepo.findByUserAndOrganization(
      userId,
      organizationId
    );
    if (!employee) {
      throw new NotFoundError(
        'Employee profile not found for current user',
        ErrorCode.EMPLOYEE_NOT_FOUND
      );
    }

    return this.getLeaveBalanceSummary(organizationId, employee.id, year);
  }

  // ==========================================================================
  // Leave Requests & Approval Chain (Rules 1 - 7)
  // ==========================================================================
  public async requestLeave(
    organizationId: string,
    actorUserId: string,
    dto: CreateLeaveRequestDto,
    ipAddress?: string | null
  ): Promise<LeaveRequestResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const employee = dto.employeeId
      ? await this.employeesRepo.findByIdAndOrganization(
          dto.employeeId,
          organizationId
        )
      : await this.employeesRepo.findByUserAndOrganization(
          actorUserId,
          organizationId
        );

    if (!employee) {
      throw new NotFoundError(
        'Employee profile not found in organization',
        ErrorCode.EMPLOYEE_NOT_FOUND
      );
    }

    const leaveType = await this.repository.findLeaveTypeById(
      dto.leaveTypeId,
      organizationId
    );
    if (!leaveType || !leaveType.isActive) {
      throw new NotFoundError(
        'Active leave type not found in organization',
        ErrorCode.LEAVE_TYPE_NOT_FOUND
      );
    }

    const startDate = this.normalizeUtcDate(dto.startDate);
    const endDate = this.normalizeUtcDate(dto.endDate);

    if (endDate.getTime() < startDate.getTime()) {
      throw new BadRequestError(
        'Leave endDate cannot be earlier than startDate',
        ErrorCode.BAD_REQUEST
      );
    }

    const calculatedDays =
      Math.floor((endDate.getTime() - startDate.getTime()) / 86400000) + 1;
    const totalDays = dto.totalDays ?? calculatedDays;
    const year = startDate.getUTCFullYear();

    // Rule 1: Employee can only request leave if leave balance exists & is sufficient
    const balance = await this.repository.findBalance(
      employee.id,
      dto.leaveTypeId,
      year
    );
    if (!balance) {
      throw new BadRequestError(
        `No leave balance allocated for leave type '${leaveType.code}' in year ${year}`,
        ErrorCode.LEAVE_BALANCE_NOT_FOUND
      );
    }

    if (balance.availableDays < totalDays) {
      throw new BadRequestError(
        `Insufficient leave balance. Available: ${balance.availableDays} days, Requested: ${totalDays} days`,
        ErrorCode.INSUFFICIENT_LEAVE_BALANCE
      );
    }

    // Rule 2 & Rule 3: Create PENDING leave request with managerId = employee.managerId
    // and reserve pendingDays in a transaction
    const createdRequest = await prisma.$transaction(async (tx) => {
      const newPending = balance.pendingDays + totalDays;
      const newAvailable = Math.max(
        0,
        balance.allocatedDays - balance.usedDays - newPending
      );

      await tx.leaveBalance.update({
        where: { id: balance.id },
        data: {
          pendingDays: newPending,
          availableDays: newAvailable,
        },
      });

      const reqRecord = await tx.leaveRequest.create({
        data: {
          organizationId,
          employeeId: employee.id,
          leaveTypeId: dto.leaveTypeId,
          managerId: employee.managerId ?? null,
          startDate,
          endDate,
          totalDays,
          reason: dto.reason,
          status: 'PENDING',
        },
        include: leaveRequestInclude,
      });

      await tx.auditLog.create({
        data: {
          organizationId,
          userId: actorUserId,
          requestId: getRequestId() ?? null,
          action: AuditAction.LEAVE_REQUESTED,
          resource: 'leave_requests',
          resourceId: reqRecord.id,
          oldValueJson: Prisma.JsonNull,
          newValueJson: {
            employeeId: employee.id,
            leaveTypeId: dto.leaveTypeId,
            startDate: startDate.toISOString(),
            endDate: endDate.toISOString(),
            totalDays,
            status: 'PENDING',
          } as Prisma.InputJsonValue,
          ipAddress: ipAddress ?? null,
        },
      });

      return reqRecord;
    });

    auditLogger.info('Leave requested', {
      action: AuditAction.LEAVE_REQUESTED,
      organizationId,
      actorId: actorUserId,
      leaveRequestId: createdRequest.id,
      employeeId: employee.id,
      totalDays,
    });

    return this.mapLeaveRequestResponse(createdRequest);
  }

  /**
   * Rule 4: Only Manager, HR Manager, Admin, Organization Owner, or Super Admin can approve/reject
   */
  private async assertCanReviewLeave(params: {
    organizationId: string;
    actorUserId: string;
    actorRoles: string[];
    leaveManagerId: string | null;
  }): Promise<void> {
    const privilegedRoles: string[] = [
      SystemRole.SUPER_ADMIN,
      SystemRole.ORGANIZATION_OWNER,
      SystemRole.ADMIN,
      SystemRole.HR_MANAGER,
    ];

    if (params.actorRoles.some((r) => privilegedRoles.includes(r))) {
      return;
    }

    if (params.leaveManagerId) {
      const actorEmployee = await this.employeesRepo.findByUserAndOrganization(
        params.actorUserId,
        params.organizationId
      );
      if (actorEmployee && actorEmployee.id === params.leaveManagerId) {
        return;
      }
    }

    throw new ForbiddenError(
      'Only the assigned reporting manager, HR Manager, or Admin can approve or reject this leave request',
      ErrorCode.INSUFFICIENT_PERMISSIONS
    );
  }

  /**
   * Rule 5: Approval occurs inside a database transaction:
   * Updates leave_request, leave_balance (AUTO LEAVE DEDUCTION), attendance_logs (ON_LEAVE), and audit_log atomically.
   */
  public async approveLeave(
    organizationId: string,
    leaveRequestId: string,
    actorUserId: string,
    actorRoles: string[],
    dto: ReviewLeaveRequestDto,
    ipAddress?: string | null
  ): Promise<LeaveRequestResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const existing = await this.repository.findLeaveRequestById(
      leaveRequestId,
      organizationId
    );
    if (!existing) {
      throw new NotFoundError(
        'Leave request not found in organization',
        ErrorCode.LEAVE_REQUEST_NOT_FOUND
      );
    }

    const transitionCheck = workflowApprovalEngine.validateTransition(
      existing.status as unknown as WorkflowStatus,
      WorkflowStatus.APPROVED
    );
    if (!transitionCheck.isValid || existing.status !== 'PENDING') {
      throw new BadRequestError(
        `Cannot approve a leave request with status '${existing.status}'`,
        ErrorCode.INVALID_LEAVE_STATUS_TRANSITION
      );
    }

    await this.assertCanReviewLeave({
      organizationId,
      actorUserId,
      actorRoles,
      leaveManagerId: existing.managerId,
    });

    const year = existing.startDate.getUTCFullYear();
    const balance = await this.repository.findBalance(
      existing.employeeId,
      existing.leaveTypeId,
      year
    );
    if (!balance) {
      throw new BadRequestError(
        'Leave balance record not found for employee',
        ErrorCode.LEAVE_BALANCE_NOT_FOUND
      );
    }

    const reviewedAt = new Date();

    const approvedRequest = await prisma.$transaction(async (tx) => {
      const newPending = Math.max(0, balance.pendingDays - existing.totalDays);
      const newUsed = balance.usedDays + existing.totalDays;
      const newAvailable = Math.max(
        0,
        balance.allocatedDays - newUsed - newPending
      );

      await tx.leaveBalance.update({
        where: { id: balance.id },
        data: {
          pendingDays: newPending,
          usedDays: newUsed,
          availableDays: newAvailable,
        },
      });

      const updatedReq = await tx.leaveRequest.update({
        where: { id: leaveRequestId },
        data: {
          status: 'APPROVED',
          approvedById: actorUserId,
          reviewComment: dto.reviewComment ?? null,
          reviewedAt,
        },
        include: leaveRequestInclude,
      });

      // Mark attendance_logs as ON_LEAVE for each date in range
      const cursor = new Date(existing.startDate);
      const end = new Date(existing.endDate);
      while (cursor <= end) {
        const attendanceDate = new Date(cursor);
        await tx.attendanceLog.upsert({
          where: {
            employeeId_attendanceDate: {
              employeeId: existing.employeeId,
              attendanceDate,
            },
          },
          update: {
            status: 'ON_LEAVE',
            notes: `Approved Leave (${existing.leaveType.code})`,
          },
          create: {
            organizationId,
            employeeId: existing.employeeId,
            attendanceDate,
            status: 'ON_LEAVE',
            notes: `Approved Leave (${existing.leaveType.code})`,
          },
        });
        cursor.setUTCDate(cursor.getUTCDate() + 1);
      }

      await tx.auditLog.create({
        data: {
          organizationId,
          userId: actorUserId,
          requestId: getRequestId() ?? null,
          action: AuditAction.LEAVE_APPROVED,
          resource: 'leave_requests',
          resourceId: leaveRequestId,
          oldValueJson: {
            status: existing.status,
            usedDays: balance.usedDays,
            pendingDays: balance.pendingDays,
            availableDays: balance.availableDays,
          } as Prisma.InputJsonValue,
          newValueJson: {
            status: 'APPROVED',
            approvedById: actorUserId,
            usedDays: newUsed,
            pendingDays: newPending,
            availableDays: newAvailable,
          } as Prisma.InputJsonValue,
          ipAddress: ipAddress ?? null,
        },
      });

      return updatedReq;
    });

    auditLogger.info('Leave approved', {
      action: AuditAction.LEAVE_APPROVED,
      organizationId,
      actorId: actorUserId,
      leaveRequestId,
      employeeId: existing.employeeId,
    });

    return this.mapLeaveRequestResponse(approvedRequest);
  }

  /**
   * Rule 6: Rejected leave does not reduce balance (restores pendingDays back to availableDays)
   */
  public async rejectLeave(
    organizationId: string,
    leaveRequestId: string,
    actorUserId: string,
    actorRoles: string[],
    dto: ReviewLeaveRequestDto,
    ipAddress?: string | null
  ): Promise<LeaveRequestResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const existing = await this.repository.findLeaveRequestById(
      leaveRequestId,
      organizationId
    );
    if (!existing) {
      throw new NotFoundError(
        'Leave request not found in organization',
        ErrorCode.LEAVE_REQUEST_NOT_FOUND
      );
    }

    const transitionCheck = workflowApprovalEngine.validateTransition(
      existing.status as unknown as WorkflowStatus,
      WorkflowStatus.REJECTED
    );
    if (!transitionCheck.isValid || existing.status !== 'PENDING') {
      throw new BadRequestError(
        `Cannot reject a leave request with status '${existing.status}'`,
        ErrorCode.INVALID_LEAVE_STATUS_TRANSITION
      );
    }

    await this.assertCanReviewLeave({
      organizationId,
      actorUserId,
      actorRoles,
      leaveManagerId: existing.managerId,
    });

    const year = existing.startDate.getUTCFullYear();
    const balance = await this.repository.findBalance(
      existing.employeeId,
      existing.leaveTypeId,
      year
    );

    const reviewedAt = new Date();

    const rejectedRequest = await prisma.$transaction(async (tx) => {
      if (balance) {
        const newPending = Math.max(0, balance.pendingDays - existing.totalDays);
        const newAvailable = Math.max(
          0,
          balance.allocatedDays - balance.usedDays - newPending
        );

        await tx.leaveBalance.update({
          where: { id: balance.id },
          data: {
            pendingDays: newPending,
            availableDays: newAvailable,
          },
        });
      }

      const updatedReq = await tx.leaveRequest.update({
        where: { id: leaveRequestId },
        data: {
          status: 'REJECTED',
          approvedById: actorUserId,
          reviewComment: dto.reviewComment ?? null,
          reviewedAt,
        },
        include: leaveRequestInclude,
      });

      await tx.auditLog.create({
        data: {
          organizationId,
          userId: actorUserId,
          requestId: getRequestId() ?? null,
          action: AuditAction.LEAVE_REJECTED,
          resource: 'leave_requests',
          resourceId: leaveRequestId,
          oldValueJson: { status: existing.status } as Prisma.InputJsonValue,
          newValueJson: {
            status: 'REJECTED',
            approvedById: actorUserId,
            reviewComment: dto.reviewComment ?? null,
          } as Prisma.InputJsonValue,
          ipAddress: ipAddress ?? null,
        },
      });

      return updatedReq;
    });

    auditLogger.info('Leave rejected', {
      action: AuditAction.LEAVE_REJECTED,
      organizationId,
      actorId: actorUserId,
      leaveRequestId,
      employeeId: existing.employeeId,
    });

    return this.mapLeaveRequestResponse(rejectedRequest);
  }

  /**
   * Rule 7: Cancelled leave restores balance
   */
  public async cancelLeave(
    organizationId: string,
    leaveRequestId: string,
    actorUserId: string,
    dto?: ReviewLeaveRequestDto,
    ipAddress?: string | null
  ): Promise<LeaveRequestResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const existing = await this.repository.findLeaveRequestById(
      leaveRequestId,
      organizationId
    );
    if (!existing) {
      throw new NotFoundError(
        'Leave request not found in organization',
        ErrorCode.LEAVE_REQUEST_NOT_FOUND
      );
    }

    if (existing.status === 'CANCELLED' || existing.status === 'REJECTED') {
      throw new BadRequestError(
        `Cannot cancel a leave request with status '${existing.status}'`,
        ErrorCode.INVALID_LEAVE_STATUS_TRANSITION
      );
    }

    const year = existing.startDate.getUTCFullYear();
    const balance = await this.repository.findBalance(
      existing.employeeId,
      existing.leaveTypeId,
      year
    );

    const cancelledRequest = await prisma.$transaction(async (tx) => {
      if (balance) {
        const newPending =
          existing.status === 'PENDING'
            ? Math.max(0, balance.pendingDays - existing.totalDays)
            : balance.pendingDays;
        const newUsed =
          existing.status === 'APPROVED'
            ? Math.max(0, balance.usedDays - existing.totalDays)
            : balance.usedDays;
        const newAvailable = Math.max(
          0,
          balance.allocatedDays - newUsed - newPending
        );

        await tx.leaveBalance.update({
          where: { id: balance.id },
          data: {
            pendingDays: newPending,
            usedDays: newUsed,
            availableDays: newAvailable,
          },
        });
      }

      const updatedReq = await tx.leaveRequest.update({
        where: { id: leaveRequestId },
        data: {
          status: 'CANCELLED',
          reviewComment: dto?.reviewComment ?? existing.reviewComment,
          reviewedAt: new Date(),
        },
        include: leaveRequestInclude,
      });

      await tx.auditLog.create({
        data: {
          organizationId,
          userId: actorUserId,
          requestId: getRequestId() ?? null,
          action: AuditAction.LEAVE_CANCELLED,
          resource: 'leave_requests',
          resourceId: leaveRequestId,
          oldValueJson: { status: existing.status } as Prisma.InputJsonValue,
          newValueJson: { status: 'CANCELLED' } as Prisma.InputJsonValue,
          ipAddress: ipAddress ?? null,
        },
      });

      return updatedReq;
    });

    auditLogger.info('Leave cancelled', {
      action: AuditAction.LEAVE_CANCELLED,
      organizationId,
      actorId: actorUserId,
      leaveRequestId,
      employeeId: existing.employeeId,
    });

    return this.mapLeaveRequestResponse(cancelledRequest);
  }

  public async getLeaveRequestById(
    organizationId: string,
    leaveRequestId: string
  ): Promise<LeaveRequestResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const req = await this.repository.findLeaveRequestById(
      leaveRequestId,
      organizationId
    );
    if (!req) {
      throw new NotFoundError(
        'Leave request not found in organization',
        ErrorCode.LEAVE_REQUEST_NOT_FOUND
      );
    }

    return this.mapLeaveRequestResponse(req);
  }

  public async listLeaveRequests(
    organizationId: string,
    query: ListLeaveRequestsQueryDto
  ): Promise<PaginatedLeaveRequestsResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const sortBy = query.sortBy ?? 'createdAt';
    const sortOrder = query.sortOrder ?? 'desc';

    const startDate = query.startDate
      ? this.normalizeUtcDate(query.startDate)
      : undefined;
    const endDate = query.endDate
      ? this.normalizeUtcDate(query.endDate)
      : undefined;

    const { requests, total } = await this.repository.findAllLeaveRequests({
      organizationId,
      page,
      limit,
      employeeId: query.employeeId,
      managerId: query.managerId,
      leaveTypeId: query.leaveTypeId,
      status: query.status,
      startDate,
      endDate,
      sortBy,
      sortOrder,
    });

    return {
      items: requests.map((r) => this.mapLeaveRequestResponse(r)),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  public async getEmployeeLeaveHistory(
    organizationId: string,
    employeeId: string,
    query: ListLeaveRequestsQueryDto
  ): Promise<PaginatedLeaveRequestsResponseDto> {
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

    return this.listLeaveRequests(organizationId, {
      ...query,
      employeeId,
    });
  }

  public async getLeaveCalendar(
    organizationId: string,
    startDateStr?: string,
    endDateStr?: string
  ): Promise<LeaveCalendarResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const now = new Date();
    const defaultStart = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}-01`;
    const defaultEnd = `${now.getUTCFullYear()}-12-31`;

    const startIso = startDateStr ? startDateStr.slice(0, 10) : defaultStart;
    const endIso = endDateStr ? endDateStr.slice(0, 10) : defaultEnd;

    const startDate = new Date(`${startIso}T00:00:00.000Z`);
    const endDate = new Date(`${endIso}T23:59:59.999Z`);

    const requests = await this.repository.findLeaveRequestsInDateRange(
      organizationId,
      startDate,
      endDate
    );

    return {
      organizationId,
      startDate: startIso,
      endDate: endIso,
      totalEntries: requests.length,
      entries: requests.map((r) => ({
        leaveRequestId: r.id,
        employeeId: r.employeeId,
        employeeCode: r.employee.employeeCode,
        employeeName: `${r.employee.user.firstName} ${r.employee.user.lastName}`,
        leaveTypeCode: r.leaveType.code,
        leaveTypeName: r.leaveType.name,
        startDate: r.startDate,
        endDate: r.endDate,
        totalDays: r.totalDays,
        status: r.status,
      })),
    };
  }
}

export const leavesService = new LeavesService();
