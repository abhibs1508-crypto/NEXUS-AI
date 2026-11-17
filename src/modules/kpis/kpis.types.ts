export interface CreateKpiTemplateDto {
  name: string;
  description?: string;
  unit: string;
  weight?: number;
  isActive?: boolean;
}

export interface AssignEmployeeKpiDto {
  employeeId: string;
  kpiTemplateId: string;
  targetValue: number;
  actualValue?: number;
  weight?: number;
}

export interface UpdateEmployeeKpiDto {
  actualValue: number;
  targetValue?: number;
}

export interface KpiTemplateResponseDto {
  id: string;
  organizationId: string;
  name: string;
  description?: string | null;
  unit: string;
  weight: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface EmployeeKpiResponseDto {
  id: string;
  organizationId: string;
  employeeId: string;
  employeeCode?: string;
  employeeName?: string;
  kpiTemplateId: string;
  kpiTemplateName: string;
  unit: string;
  targetValue: number;
  actualValue: number;
  achievementPercentage: number;
  weight: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface EmployeeKpiSummaryResponseDto {
  employeeId: string;
  overallKpiScore: number;
  totalKpis: number;
  kpis: EmployeeKpiResponseDto[];
}
