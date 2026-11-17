export const StructureItemValueType = {
  FIXED: 'FIXED',
  PERCENTAGE: 'PERCENTAGE',
} as const;

export type StructureItemValueTypeValue =
  (typeof StructureItemValueType)[keyof typeof StructureItemValueType];

export interface SalaryStructureItemInputDto {
  salaryComponentId: string;
  value: number;
  valueType?: StructureItemValueTypeValue;
  displayOrder?: number;
}

export interface SalaryStructureItemResponseDto {
  id: string;
  salaryStructureId: string;
  salaryComponentId: string;
  value: number;
  valueType: StructureItemValueTypeValue | string;
  displayOrder: number;
  component: {
    id: string;
    name: string;
    code: string;
    componentType: string;
    calculationType: string;
    isTaxable: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface SalaryStructureResponseDto {
  id: string;
  organizationId: string;
  name: string;
  description: string | null;
  isActive: boolean;
  items: SalaryStructureItemResponseDto[];
  assignedEmployeesCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateSalaryStructureDto {
  name: string;
  description?: string | null;
  isActive?: boolean;
  items?: SalaryStructureItemInputDto[];
}

export interface UpdateSalaryStructureDto {
  name?: string;
  description?: string | null;
  isActive?: boolean;
  items?: SalaryStructureItemInputDto[];
}

export interface ListSalaryStructuresQueryDto {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
}

export interface PaginatedSalaryStructuresResponseDto {
  items: SalaryStructureResponseDto[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
