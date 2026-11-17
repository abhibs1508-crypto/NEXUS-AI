export interface DepartmentCostItem {
  departmentId: string;
  departmentName: string;
  employeeCount: number;
  totalAnnualCTC: number;
  averageAnnualCTC: number;
  percentageOfTotal: number;
}

export interface CompensationDashboardDto {
  generatedAt: Date;
  summary: {
    totalEmployeesWithSalary: number;
    totalAnnualPayrollCost: number;
    totalMonthlyGrossCost: number;
    averageAnnualCTC: number;
    averageMonthlyGross: number;
  };
  highestPaid: {
    employeeId: string;
    employeeCode: string;
    employeeName: string;
    designationTitle: string;
    departmentName: string;
    annualCTC: number;
  }[];
  lowestPaid: {
    employeeId: string;
    employeeCode: string;
    employeeName: string;
    designationTitle: string;
    departmentName: string;
    annualCTC: number;
  }[];
  departmentPayrollCosts: DepartmentCostItem[];
  salaryDistribution: {
    bracket: string;
    employeeCount: number;
    totalCTC: number;
    percentage: number;
  }[];
  monthlyCostTrend: {
    month: number;
    year: number;
    period: string;
    headcount: number;
    totalGrossSalary: number;
    totalNetSalary: number;
  }[];
}

export interface CompensationBenchmarkDto {
  generatedAt: Date;
  bandWiseCost: {
    band: string;
    minRange: number;
    maxRange: number;
    employeeCount: number;
    totalCTC: number;
    averageCTC: number;
  }[];
  levelWiseCost: {
    designationId: string;
    designationTitle: string;
    employeeCount: number;
    minCTC: number;
    maxCTC: number;
    avgCTC: number;
    medianCTC: number;
  }[];
  departmentWiseCost: {
    departmentId: string;
    departmentName: string;
    employeeCount: number;
    minCTC: number;
    maxCTC: number;
    avgCTC: number;
    totalCTC: number;
  }[];
}

export interface IncrementSimulatorQueryDto {
  percentage: number;
  departmentId?: string;
}

export interface IncrementSimulatorDto {
  simulatedPercentage: number;
  departmentFilter?: string;
  generatedAt: Date;
  organizationCostImpact: {
    currentTotalAnnualCTC: number;
    projectedTotalAnnualCTC: number;
    additionalAnnualCost: number;
    currentMonthlyGross: number;
    projectedMonthlyGross: number;
    additionalMonthlyCost: number;
    percentageIncrease: number;
  };
  departmentCostImpact: {
    departmentId: string;
    departmentName: string;
    employeeCount: number;
    currentAnnualCTC: number;
    projectedAnnualCTC: number;
    additionalCost: number;
  }[];
}
