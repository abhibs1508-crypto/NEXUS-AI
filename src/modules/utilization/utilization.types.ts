export type UtilizationClassification =
  | 'UNDERUTILIZED'
  | 'OPTIMAL'
  | 'FULLY_UTILIZED'
  | 'OVERLOADED';

export interface EmployeeUtilizationDto {
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  departmentName: string | null;
  designationTitle: string | null;
  billableHours: number;
  nonBillableHours: number;
  totalLoggedHours: number;
  capacityHours: number;
  utilizationPercentage: number;
  classification: UtilizationClassification;
}

export interface ResourceHeatmapDto {
  overallUtilizationPercentage: number;
  totalBillableHours: number;
  totalCapacityHours: number;
  summary: {
    underutilizedCount: number;
    optimalCount: number;
    fullyUtilizedCount: number;
    overloadedCount: number;
    totalStaff: number;
  };
  departmentBreakdown: Array<{
    departmentId: string;
    departmentName: string;
    utilizationPercentage: number;
    classification: UtilizationClassification;
    staffCount: number;
  }>;
  staff: EmployeeUtilizationDto[];
}

export interface ListUtilizationQuery {
  startDate?: string;
  endDate?: string;
  departmentId?: string;
  classification?: UtilizationClassification;
}
