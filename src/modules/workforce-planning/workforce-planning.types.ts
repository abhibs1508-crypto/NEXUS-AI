export type ForecastHorizon = '30_DAYS' | '60_DAYS' | '90_DAYS' | '180_DAYS';

export interface WorkforceForecastDto {
  id: string;
  organizationId: string;
  forecastDate: Date;
  resourceDemand: number;
  resourceCapacity: number;
  hiringGap: number;
  forecastType: string;
  createdAt: Date;
}

export interface DemandPredictionDto {
  horizon: ForecastHorizon;
  horizonDays: number;
  targetDate: Date;
  projectCount: number;
  requiredFTE: number;
  availableFTE: number;
  hiringGapFTE: number;
  demandHours: number;
  capacityHours: number;
  projectDemands: Array<{
    projectId: string;
    projectName: string;
    projectCode: string;
    startDate: Date;
    endDate: Date;
    requiredFTE: number;
  }>;
}

export interface SkillGapItemDto {
  skillName: string;
  demandedHeadcount: number;
  availableHeadcount: number;
  deficitHeadcount: number;
  hasGap: boolean;
  requiredLevels: string[];
}

export interface SkillGapAnalysisDto {
  totalSkillsTracked: number;
  skillsWithGapsCount: number;
  totalHiringNeedsCount: number;
  skillGaps: SkillGapItemDto[];
}

export interface WorkforceHealthDashboardDto {
  totalHeadcount: number;
  activeHeadcount: number;
  capacityHours: number;
  billableHours: number;
  utilizationPercentage: number;
  benchCount: number;
  benchPercentage: number;
  forecastDemandFTE: number;
  hiringGapFTE: number;
  capacityStatus: 'HEALTHY' | 'CONSTRAINED' | 'CRITICAL';
}

export interface ExecutiveCommandCenterDto {
  organizationId: string;
  generatedAt: Date;
  projectsOverview: {
    totalProjects: number;
    activeProjects: number;
    completedProjects: number;
    delayedProjects: number;
    healthCounts: {
      green: number;
      amber: number;
      red: number;
    };
  };
  resourcesOverview: {
    totalEmployees: number;
    utilizationPercentage: number;
    benchPercentage: number;
    benchEmployeesCount: number;
  };
  financialsOverview: {
    totalRevenue: number;
    totalCost: number;
    totalProfit: number;
    profitMarginPercentage: number;
    plannedBudget: number;
    remainingBudget: number;
  };
  forecastOverview: {
    horizon30Days: DemandPredictionDto;
    horizon90Days: DemandPredictionDto;
    topSkillGaps: SkillGapItemDto[];
  };
}

export interface GenerateForecastInput {
  horizon?: ForecastHorizon;
}
