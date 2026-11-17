import {
  BadRequestError,
  NotFoundError,
} from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditLogger } from '../../core/logger/logger';
import { FeatureFlagKey } from '../features/features.constants';
import { featuresService, FeaturesService } from '../features/features.service';
import {
  EmployeeSalaryRepository,
  employeeSalaryRepository,
  EmployeeSalaryWithDetails,
} from './employee-salary.repository';
import {
  AssignEmployeeSalaryDto,
  EmployeeSalaryResponseDto,
  ReviseEmployeeSalaryDto,
} from './employee-salary.types';

export class EmployeeSalaryService {
  constructor(
    private readonly repository: EmployeeSalaryRepository = employeeSalaryRepository,
    private readonly features: FeaturesService = featuresService
  ) {}

  private async assertPayrollFeaturesEnabled(organizationId: string): Promise<void> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.PAYROLL);
  }

  public calculateBreakdown(
    annualCTC: number,
    structure: EmployeeSalaryWithDetails['salaryStructure']
  ): {
    monthlyGross: number;
    monthlyNetExpected: number;
    componentsBreakdown: EmployeeSalaryResponseDto['componentsBreakdown'];
  } {
    const monthlyGross = Math.round((annualCTC / 12) * 100) / 100;
    let totalDeductions = 0;

    const componentsBreakdown = structure.items.map((item) => {
      let monthlyAmount = 0;
      if (item.valueType === 'PERCENTAGE') {
        monthlyAmount = Math.round(((monthlyGross * item.value) / 100) * 100) / 100;
      } else {
        monthlyAmount = item.value;
      }

      if (item.salaryComponent.componentType === 'DEDUCTION') {
        totalDeductions += monthlyAmount;
      }

      return {
        componentId: item.salaryComponent.id,
        name: item.salaryComponent.name,
        code: item.salaryComponent.code,
        componentType: item.salaryComponent.componentType,
        calculationType: item.salaryComponent.calculationType,
        value: item.value,
        valueType: item.valueType,
        monthlyAmount,
      };
    });

    const monthlyNetExpected = Math.round((monthlyGross - totalDeductions) * 100) / 100;

    if (monthlyNetExpected < 0) {
      throw new BadRequestError(
        'Negative salary calculation is not permitted: total deductions exceed earnings',
        ErrorCode.NEGATIVE_SALARY_NOT_ALLOWED
      );
    }

    return {
      monthlyGross,
      monthlyNetExpected,
      componentsBreakdown,
    };
  }

  public async getEmployeeSalary(
    organizationId: string,
    employeeId: string
  ): Promise<EmployeeSalaryResponseDto> {
    await this.assertPayrollFeaturesEnabled(organizationId);

    const activeSalary = await this.repository.findActiveByEmployeeId(
      employeeId,
      organizationId
    );
    if (!activeSalary) {
      throw new NotFoundError(
        'No active salary structure assigned to this employee',
        ErrorCode.EMPLOYEE_SALARY_NOT_FOUND
      );
    }

    const { componentsBreakdown } = this.calculateBreakdown(
      activeSalary.annualCTC,
      activeSalary.salaryStructure
    );

    const revisions = await this.repository.findRevisionsByEmployeeId(
      employeeId,
      organizationId
    );

    return {
      id: activeSalary.id,
      organizationId: activeSalary.organizationId,
      employeeId: activeSalary.employeeId,
      employeeCode: activeSalary.employee.employeeCode,
      employeeName: `${activeSalary.employee.user.firstName} ${activeSalary.employee.user.lastName}`,
      salaryStructureId: activeSalary.salaryStructureId,
      salaryStructureName: activeSalary.salaryStructure.name,
      annualCTC: activeSalary.annualCTC,
      monthlyGross: activeSalary.monthlyGross,
      monthlyNetExpected: activeSalary.monthlyNetExpected,
      effectiveFrom: activeSalary.effectiveFrom,
      effectiveTo: activeSalary.effectiveTo,
      isActive: activeSalary.isActive,
      componentsBreakdown,
      revisionHistory: revisions.map((r) => ({
        id: r.id,
        organizationId: r.organizationId,
        employeeId: r.employeeId,
        previousCTC: r.previousCTC,
        newCTC: r.newCTC,
        effectiveDate: r.effectiveDate,
        reason: r.reason,
        approvedById: r.approvedById,
        createdAt: r.createdAt,
      })),
      createdAt: activeSalary.createdAt,
      updatedAt: activeSalary.updatedAt,
    };
  }

  public async assignSalary(
    organizationId: string,
    dto: AssignEmployeeSalaryDto,
    actorId: string
  ): Promise<EmployeeSalaryResponseDto> {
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

    const structure = await this.repository.findSalaryStructureById(
      dto.salaryStructureId,
      organizationId
    );
    if (!structure) {
      throw new NotFoundError(
        'Salary structure not found in organization',
        ErrorCode.SALARY_STRUCTURE_NOT_FOUND
      );
    }

    const existingActive = await this.repository.findActiveByEmployeeId(
      dto.employeeId,
      organizationId
    );

    const { monthlyGross, monthlyNetExpected, componentsBreakdown } =
      this.calculateBreakdown(dto.annualCTC, structure);

    const assigned = await this.repository.assignSalary({
      organizationId,
      employeeId: dto.employeeId,
      salaryStructureId: dto.salaryStructureId,
      annualCTC: dto.annualCTC,
      monthlyGross,
      monthlyNetExpected,
      effectiveFrom: new Date(dto.effectiveFrom),
      effectiveTo: dto.effectiveTo ? new Date(dto.effectiveTo) : null,
      actorId,
      reason: dto.reason,
      isRevision: false,
      previousCTC: existingActive ? existingActive.annualCTC : 0,
    });

    auditLogger.info('Employee salary assigned', {
      action: 'SALARY_ASSIGNED',
      organizationId,
      actorId,
      employeeId: dto.employeeId,
      annualCTC: dto.annualCTC,
      salaryStructureId: dto.salaryStructureId,
    });

    const revisions = await this.repository.findRevisionsByEmployeeId(
      dto.employeeId,
      organizationId
    );

    return {
      id: assigned.id,
      organizationId: assigned.organizationId,
      employeeId: assigned.employeeId,
      employeeCode: assigned.employee.employeeCode,
      employeeName: `${assigned.employee.user.firstName} ${assigned.employee.user.lastName}`,
      salaryStructureId: assigned.salaryStructureId,
      salaryStructureName: assigned.salaryStructure.name,
      annualCTC: assigned.annualCTC,
      monthlyGross: assigned.monthlyGross,
      monthlyNetExpected: assigned.monthlyNetExpected,
      effectiveFrom: assigned.effectiveFrom,
      effectiveTo: assigned.effectiveTo,
      isActive: assigned.isActive,
      componentsBreakdown,
      revisionHistory: revisions.map((r) => ({
        id: r.id,
        organizationId: r.organizationId,
        employeeId: r.employeeId,
        previousCTC: r.previousCTC,
        newCTC: r.newCTC,
        effectiveDate: r.effectiveDate,
        reason: r.reason,
        approvedById: r.approvedById,
        createdAt: r.createdAt,
      })),
      createdAt: assigned.createdAt,
      updatedAt: assigned.updatedAt,
    };
  }

  public async reviseSalary(
    organizationId: string,
    employeeId: string,
    dto: ReviseEmployeeSalaryDto,
    actorId: string
  ): Promise<EmployeeSalaryResponseDto> {
    await this.assertPayrollFeaturesEnabled(organizationId);

    const existingActive = await this.repository.findActiveByEmployeeId(
      employeeId,
      organizationId
    );
    if (!existingActive) {
      throw new NotFoundError(
        'No active salary structure found for employee to revise',
        ErrorCode.EMPLOYEE_SALARY_NOT_FOUND
      );
    }

    const structureId = dto.salaryStructureId ?? existingActive.salaryStructureId;
    const structure = await this.repository.findSalaryStructureById(
      structureId,
      organizationId
    );
    if (!structure) {
      throw new NotFoundError(
        'Salary structure not found in organization',
        ErrorCode.SALARY_STRUCTURE_NOT_FOUND
      );
    }

    const newCTC = dto.annualCTC ?? existingActive.annualCTC;
    const { monthlyGross, monthlyNetExpected, componentsBreakdown } =
      this.calculateBreakdown(newCTC, structure);

    const revised = await this.repository.assignSalary({
      organizationId,
      employeeId,
      salaryStructureId: structureId,
      annualCTC: newCTC,
      monthlyGross,
      monthlyNetExpected,
      effectiveFrom: new Date(dto.effectiveDate),
      effectiveTo: dto.effectiveTo ? new Date(dto.effectiveTo) : null,
      actorId,
      reason: dto.reason ?? 'Salary Revision',
      isRevision: true,
      previousCTC: existingActive.annualCTC,
    });

    auditLogger.info('Employee salary revised', {
      action: 'SALARY_REVISED',
      organizationId,
      actorId,
      employeeId,
      previousCTC: existingActive.annualCTC,
      newCTC,
      effectiveDate: dto.effectiveDate,
    });

    const revisions = await this.repository.findRevisionsByEmployeeId(
      employeeId,
      organizationId
    );

    return {
      id: revised.id,
      organizationId: revised.organizationId,
      employeeId: revised.employeeId,
      employeeCode: revised.employee.employeeCode,
      employeeName: `${revised.employee.user.firstName} ${revised.employee.user.lastName}`,
      salaryStructureId: revised.salaryStructureId,
      salaryStructureName: revised.salaryStructure.name,
      annualCTC: revised.annualCTC,
      monthlyGross: revised.monthlyGross,
      monthlyNetExpected: revised.monthlyNetExpected,
      effectiveFrom: revised.effectiveFrom,
      effectiveTo: revised.effectiveTo,
      isActive: revised.isActive,
      componentsBreakdown,
      revisionHistory: revisions.map((r) => ({
        id: r.id,
        organizationId: r.organizationId,
        employeeId: r.employeeId,
        previousCTC: r.previousCTC,
        newCTC: r.newCTC,
        effectiveDate: r.effectiveDate,
        reason: r.reason,
        approvedById: r.approvedById,
        createdAt: r.createdAt,
      })),
      createdAt: revised.createdAt,
      updatedAt: revised.updatedAt,
    };
  }
}

export const employeeSalaryService = new EmployeeSalaryService();
