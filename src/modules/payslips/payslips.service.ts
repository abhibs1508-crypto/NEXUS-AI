import {
  ForbiddenError,
  NotFoundError,
} from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { FeatureFlagKey } from '../features/features.constants';
import { featuresService, FeaturesService } from '../features/features.service';
import {
  PayslipsRepository,
  payslipsRepository,
  PayslipWithDetails,
} from './payslips.repository';
import {
  ListPayslipsQueryDto,
  PaginatedPayslipsResponseDto,
  PayslipDownloadDataDto,
  PayslipItemResponseDto,
} from './payslips.types';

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

export class PayslipsService {
  constructor(
    private readonly repository: PayslipsRepository = payslipsRepository,
    private readonly features: FeaturesService = featuresService
  ) {}

  private async assertPayrollFeaturesEnabled(organizationId: string): Promise<void> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.PAYROLL);
  }

  private mapItem(p: PayslipWithDetails): PayslipItemResponseDto {
    const monthName = MONTH_NAMES[p.month - 1] || `Month ${p.month}`;
    return {
      id: p.id,
      organizationId: p.organizationId,
      payrollRunId: p.payrollRunId,
      employeeId: p.employeeId,
      employeeCode: p.employee.employeeCode,
      employeeName: `${p.employee.user.firstName} ${p.employee.user.lastName}`,
      departmentName: p.employee.department?.name,
      designationTitle: p.employee.designation?.title,
      month: p.month,
      year: p.year,
      period: `${monthName} ${p.year}`,
      grossSalary: p.payrollRun.grossSalary,
      totalAllowances: p.payrollRun.totalAllowances,
      totalBonuses: p.payrollRun.totalBonuses,
      totalDeductions: p.payrollRun.totalDeductions,
      netSalary: p.payrollRun.netSalary,
      pdfUrl: p.pdfUrl,
      generatedAt: p.generatedAt,
      createdAt: p.createdAt,
    };
  }

  private numberToWords(amount: number): string {
    const integerPart = Math.floor(amount);
    return `USD ${integerPart.toLocaleString('en-US')} and ${Math.round((amount - integerPart) * 100)}/100 only`;
  }

  public async getMyPayslips(
    organizationId: string,
    userId: string,
    query: ListPayslipsQueryDto
  ): Promise<PaginatedPayslipsResponseDto> {
    await this.assertPayrollFeaturesEnabled(organizationId);

    const employee = await this.repository.findEmployeeByUserId(userId, organizationId);
    if (!employee) {
      throw new NotFoundError(
        'No employee profile linked to current user',
        ErrorCode.EMPLOYEE_NOT_FOUND
      );
    }

    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const { items, total } = await this.repository.findAllByEmployee({
      employeeId: employee.id,
      organizationId,
      page,
      limit,
      year: query.year,
      month: query.month,
    });

    return {
      items: items.map((p) => this.mapItem(p)),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  public async getPayslipById(
    organizationId: string,
    payslipId: string,
    userId: string,
    permissions: string[]
  ): Promise<PayslipItemResponseDto> {
    await this.assertPayrollFeaturesEnabled(organizationId);

    const payslip = await this.repository.findByIdAndOrganization(
      payslipId,
      organizationId
    );
    if (!payslip) {
      throw new NotFoundError(
        'Payslip not found in organization',
        ErrorCode.PAYSLIP_NOT_FOUND
      );
    }

    // Security check: Either user owns the payslip, or user has payroll.read/salary.read
    const employee = await this.repository.findEmployeeByUserId(userId, organizationId);
    const isOwner = employee && employee.id === payslip.employeeId;
    const canReadAll =
      permissions.includes(SystemPermission.PAYROLL_READ) ||
      permissions.includes(SystemPermission.SALARY_READ);

    if (!isOwner && !canReadAll) {
      throw new ForbiddenError(
        'You are not authorized to view this payslip',
        ErrorCode.FORBIDDEN
      );
    }

    return this.mapItem(payslip);
  }

  public async downloadPayslip(
    organizationId: string,
    payslipId: string,
    userId: string,
    permissions: string[]
  ): Promise<PayslipDownloadDataDto> {
    await this.assertPayrollFeaturesEnabled(organizationId);

    const payslip = await this.repository.findByIdAndOrganization(
      payslipId,
      organizationId
    );
    if (!payslip) {
      throw new NotFoundError(
        'Payslip not found in organization',
        ErrorCode.PAYSLIP_NOT_FOUND
      );
    }

    const employee = await this.repository.findEmployeeByUserId(userId, organizationId);
    const isOwner = employee && employee.id === payslip.employeeId;
    const canExport =
      permissions.includes(SystemPermission.PAYROLL_EXPORT) ||
      permissions.includes(SystemPermission.PAYROLL_READ) ||
      permissions.includes(SystemPermission.SALARY_READ);

    if (!isOwner && !canExport) {
      throw new ForbiddenError(
        'You are not authorized to download this payslip',
        ErrorCode.FORBIDDEN
      );
    }

    const monthName = MONTH_NAMES[payslip.month - 1] || `Month ${payslip.month}`;

    return {
      payslipId: payslip.id,
      organizationName: payslip.organization.name,
      organizationSlug: payslip.organization.slug,
      employeeCode: payslip.employee.employeeCode,
      employeeName: `${payslip.employee.user.firstName} ${payslip.employee.user.lastName}`,
      departmentName: payslip.employee.department?.name || 'General',
      designationTitle: payslip.employee.designation?.title || 'Staff',
      month: payslip.month,
      year: payslip.year,
      period: `${monthName} ${payslip.year}`,
      attendanceDays: payslip.payrollRun.attendanceDays,
      paidDays: payslip.payrollRun.paidDays,
      lwpDays: payslip.payrollRun.lwpDays,
      grossSalary: payslip.payrollRun.grossSalary,
      totalAllowances: payslip.payrollRun.totalAllowances,
      totalBonuses: payslip.payrollRun.totalBonuses,
      totalDeductions: payslip.payrollRun.totalDeductions,
      netSalary: payslip.payrollRun.netSalary,
      netSalaryWords: this.numberToWords(payslip.payrollRun.netSalary),
      downloadUrl: `/api/v1/payslips/${payslip.id}/download`,
      generatedAt: payslip.generatedAt,
    };
  }
}

export const payslipsService = new PayslipsService();
