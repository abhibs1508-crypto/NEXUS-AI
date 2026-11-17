export interface SalaryRevisionHistoryDto {
  id: string;
  organizationId: string;
  employeeId: string;
  previousCTC: number;
  newCTC: number;
  effectiveDate: Date;
  reason: string | null;
  approvedById: string | null;
  createdAt: Date;
}

export interface EmployeeSalaryResponseDto {
  id: string;
  organizationId: string;
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  salaryStructureId: string;
  salaryStructureName: string;
  annualCTC: number;
  monthlyGross: number;
  monthlyNetExpected: number;
  effectiveFrom: Date;
  effectiveTo: Date | null;
  isActive: boolean;
  componentsBreakdown: {
    componentId: string;
    name: string;
    code: string;
    componentType: string;
    calculationType: string;
    value: number;
    valueType: string;
    monthlyAmount: number;
  }[];
  revisionHistory: SalaryRevisionHistoryDto[];
  createdAt: Date;
  updatedAt: Date;
}

export interface AssignEmployeeSalaryDto {
  employeeId: string;
  salaryStructureId: string;
  annualCTC: number;
  effectiveFrom: string;
  effectiveTo?: string | null;
  reason?: string | null;
}

export interface ReviseEmployeeSalaryDto {
  salaryStructureId?: string;
  annualCTC?: number;
  effectiveDate: string;
  effectiveTo?: string | null;
  reason?: string | null;
}
