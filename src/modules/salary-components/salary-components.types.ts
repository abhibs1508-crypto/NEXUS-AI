export const SalaryComponentType = {
  EARNING: 'EARNING',
  DEDUCTION: 'DEDUCTION',
  REIMBURSEMENT: 'REIMBURSEMENT',
  BONUS: 'BONUS',
  ALLOWANCE: 'ALLOWANCE',
} as const;

export type SalaryComponentTypeValue =
  (typeof SalaryComponentType)[keyof typeof SalaryComponentType];

export const SalaryCalculationType = {
  FIXED: 'FIXED',
  PERCENTAGE: 'PERCENTAGE',
} as const;

export type SalaryCalculationTypeValue =
  (typeof SalaryCalculationType)[keyof typeof SalaryCalculationType];

export interface SalaryComponentResponseDto {
  id: string;
  organizationId: string;
  name: string;
  code: string;
  componentType: SalaryComponentTypeValue | string;
  calculationType: SalaryCalculationTypeValue | string;
  isTaxable: boolean;
  isActive: boolean;
  description: string | null;
  structureUsageCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateSalaryComponentDto {
  name: string;
  code: string;
  componentType: SalaryComponentTypeValue;
  calculationType?: SalaryCalculationTypeValue;
  isTaxable?: boolean;
  isActive?: boolean;
  description?: string | null;
}

export interface UpdateSalaryComponentDto {
  name?: string;
  code?: string;
  componentType?: SalaryComponentTypeValue;
  calculationType?: SalaryCalculationTypeValue;
  isTaxable?: boolean;
  isActive?: boolean;
  description?: string | null;
}

export interface ListSalaryComponentsQueryDto {
  page?: number;
  limit?: number;
  search?: string;
  componentType?: SalaryComponentTypeValue;
  isActive?: boolean;
}

export interface PaginatedSalaryComponentsResponseDto {
  items: SalaryComponentResponseDto[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
