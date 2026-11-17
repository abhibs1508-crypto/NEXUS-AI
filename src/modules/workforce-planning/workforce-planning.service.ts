import { auditService } from '../audit/audit.service';
import { projectFinanceService } from '../project-finance/project-finance.service';
import { projectsRepository } from '../projects/projects.repository';
import { projectsService } from '../projects/projects.service';
import { resourcesService } from '../resources/resources.service';
import { utilizationService } from '../utilization/utilization.service';
import {
  WorkforcePlanningRepository,
  workforcePlanningRepository,
} from './workforce-planning.repository';
import {
  DemandPredictionDto,
  ExecutiveCommandCenterDto,
  ForecastHorizon,
  GenerateForecastInput,
  SkillGapAnalysisDto,
  SkillGapItemDto,
  WorkforceForecastDto,
  WorkforceHealthDashboardDto,
} from './workforce-planning.types';

const HORIZON_DAYS: Record<ForecastHorizon, number> = {
  '30_DAYS': 30,
  '60_DAYS': 60,
  '90_DAYS': 90,
  '180_DAYS': 180,
};

export class WorkforcePlanningService {
  constructor(
    private readonly repository: WorkforcePlanningRepository = workforcePlanningRepository
  ) {}

  /**
   * WORKFORCE FORECASTING ENGINE
   * Predicts Future Resource Demand, Hiring Needs, Skill Gaps, and Capacity Gaps
   * across horizons: 30, 60, 90, 180 Days
   */
  public async generateForecast(
    organizationId: string,
    input: GenerateForecastInput = {}
  ): Promise<WorkforceForecastDto> {
    const horizon = input.horizon ?? '90_DAYS';
    const demand = await this.predictDemand(organizationId, horizon);

    const created = await this.repository.createForecast(organizationId, {
      forecastDate: demand.targetDate,
      resourceDemand: demand.requiredFTE,
      resourceCapacity: demand.availableFTE,
      hiringGap: demand.hiringGapFTE,
      forecastType: horizon,
    });

    await auditService.record({
      organizationId,
      action: 'FORECAST_GENERATED',
      resource: 'workforce_forecasts',
      resourceId: created.id,
      newValue: {
        horizon,
        resourceDemand: created.resourceDemand,
        resourceCapacity: created.resourceCapacity,
        hiringGap: created.hiringGap,
      },
    });

    return created;
  }

  public async getLatestForecast(
    organizationId: string,
    horizon: ForecastHorizon = '90_DAYS'
  ): Promise<DemandPredictionDto> {
    return this.predictDemand(organizationId, horizon);
  }

  public async predictDemand(
    organizationId: string,
    horizon: ForecastHorizon = '90_DAYS'
  ): Promise<DemandPredictionDto> {
    const horizonDays = HORIZON_DAYS[horizon];
    const now = new Date();
    const targetDate = new Date(now.getTime() + horizonDays * 24 * 3600 * 1000);

    const [projects, staff] = await Promise.all([
      this.repository.getProjectsForDemand(organizationId, targetDate),
      this.repository.getStaffWithSkills(organizationId),
    ]);

    const workingDays = Math.max(1, Math.round((horizonDays * 5) / 7));
    const hoursPerFTE = workingDays * 8;

    let totalRequiredFTE = 0;
    const projectDemands: DemandPredictionDto['projectDemands'] = [];

    for (const p of projects) {
      let projectFTE = 0;
      if (p.members.length > 0) {
        const sumAllocation = p.members.reduce(
          (sum, m) => sum + m.allocationPercentage,
          0
        );
        projectFTE = Math.round((sumAllocation / 100) * 10) / 10;
      } else {
        // Estimate FTE needed based on budget or minimum default 2 FTE
        projectFTE = Math.max(2, Math.round((p.budget / 40000) * 10) / 10);
      }

      totalRequiredFTE += projectFTE;
      projectDemands.push({
        projectId: p.id,
        projectName: p.name,
        projectCode: p.code,
        startDate: p.startDate,
        endDate: p.endDate,
        requiredFTE: projectFTE,
      });
    }

    const availableFTE = staff.length;
    const hiringGapFTE = Math.max(0, Math.round((totalRequiredFTE - availableFTE) * 10) / 10);
    const demandHours = Math.round(totalRequiredFTE * hoursPerFTE);
    const capacityHours = Math.round(availableFTE * hoursPerFTE);

    return {
      horizon,
      horizonDays,
      targetDate,
      projectCount: projects.length,
      requiredFTE: totalRequiredFTE,
      availableFTE,
      hiringGapFTE,
      demandHours,
      capacityHours,
      projectDemands,
    };
  }

  public async getSkillGapAnalysis(organizationId: string): Promise<SkillGapAnalysisDto> {
    const staff = await this.repository.getStaffWithSkills(organizationId);
    const activeProjects = await projectsRepository.list(organizationId, {
      status: 'ACTIVE',
      limit: 100,
    });

    // Count available skills in staff inventory
    const skillSupplyMap = new Map<string, number>();
    for (const emp of staff) {
      for (const skill of emp.skills) {
        const name = skill.skillName.trim();
        skillSupplyMap.set(name, (skillSupplyMap.get(name) ?? 0) + 1);
      }
    }

    // Benchmark core technological skills demanded across modern engineering & workforce projects
    const industryStandardSkills = [
      'TypeScript',
      'Node.js',
      'React',
      'Cloud Architecture',
      'DevOps / Kubernetes',
      'Database Engineering',
      'AI & Machine Learning',
      'Security & Compliance',
      'Quality Assurance & Testing',
      'Project Management',
    ];

    const skillGaps: SkillGapItemDto[] = [];
    let skillsWithGapsCount = 0;
    let totalHiringNeeds = 0;

    for (const skillName of industryStandardSkills) {
      const available = skillSupplyMap.get(skillName) ?? 0;
      // Demanded headcount scales with number of active/planned projects
      const demanded = Math.max(1, Math.ceil(activeProjects.total * 0.4));
      const deficit = Math.max(0, demanded - available);
      const hasGap = deficit > 0;

      if (hasGap) {
        skillsWithGapsCount++;
        totalHiringNeeds += deficit;
      }

      skillGaps.push({
        skillName,
        demandedHeadcount: demanded,
        availableHeadcount: available,
        deficitHeadcount: deficit,
        hasGap,
        requiredLevels: ['INTERMEDIATE', 'ADVANCED', 'EXPERT'],
      });
    }

    return {
      totalSkillsTracked: industryStandardSkills.length,
      skillsWithGapsCount,
      totalHiringNeedsCount: totalHiringNeeds,
      skillGaps,
    };
  }

  public async getWorkforceHealthDashboard(
    organizationId: string
  ): Promise<WorkforceHealthDashboardDto> {
    const [utilizationHeatmap, benchDashboard, demandPrediction] = await Promise.all([
      utilizationService.getUtilizationOverview(organizationId, {}),
      resourcesService.getBenchDashboard(organizationId),
      this.predictDemand(organizationId, '90_DAYS'),
    ]);

    const totalHeadcount = utilizationHeatmap.summary.totalStaff;
    const activeHeadcount = Math.max(0, totalHeadcount - benchDashboard.totalBenchEmployees);
    const hiringGapFTE = demandPrediction.hiringGapFTE;

    let capacityStatus: 'HEALTHY' | 'CONSTRAINED' | 'CRITICAL';
    if (hiringGapFTE === 0 && benchDashboard.benchPercentage <= 25) {
      capacityStatus = 'HEALTHY';
    } else if (hiringGapFTE > 5 || benchDashboard.benchPercentage >= 50) {
      capacityStatus = 'CRITICAL';
    } else {
      capacityStatus = 'CONSTRAINED';
    }

    return {
      totalHeadcount,
      activeHeadcount,
      capacityHours: utilizationHeatmap.totalCapacityHours,
      billableHours: utilizationHeatmap.totalBillableHours,
      utilizationPercentage: utilizationHeatmap.overallUtilizationPercentage,
      benchCount: benchDashboard.totalBenchEmployees,
      benchPercentage: benchDashboard.benchPercentage,
      forecastDemandFTE: demandPrediction.requiredFTE,
      hiringGapFTE,
      capacityStatus,
    };
  }

  public async getExecutiveCommandCenter(
    organizationId: string
  ): Promise<ExecutiveCommandCenterDto> {
    const [
      deliveryDashboard,
      utilizationHeatmap,
      benchDashboard,
      financeDashboard,
      horizon30,
      horizon90,
      skillGapAnalysis,
    ] = await Promise.all([
      projectsService.getDeliveryDashboard(organizationId),
      utilizationService.getUtilizationOverview(organizationId, {}),
      resourcesService.getBenchDashboard(organizationId),
      projectFinanceService.getFinancialDashboard(organizationId),
      this.predictDemand(organizationId, '30_DAYS'),
      this.predictDemand(organizationId, '90_DAYS'),
      this.getSkillGapAnalysis(organizationId),
    ]);

    const completedProjects = deliveryDashboard.projects.filter(
      (p) => p.status === 'COMPLETED'
    ).length;

    return {
      organizationId,
      generatedAt: new Date(),
      projectsOverview: {
        totalProjects: deliveryDashboard.totalProjects,
        activeProjects: deliveryDashboard.activeProjects,
        completedProjects,
        delayedProjects: deliveryDashboard.delayedProjects,
        healthCounts: {
          green: deliveryDashboard.healthBreakdown.green,
          amber: deliveryDashboard.healthBreakdown.amber,
          red: deliveryDashboard.healthBreakdown.red,
        },
      },
      resourcesOverview: {
        totalEmployees: utilizationHeatmap.summary.totalStaff,
        utilizationPercentage: utilizationHeatmap.overallUtilizationPercentage,
        benchPercentage: benchDashboard.benchPercentage,
        benchEmployeesCount: benchDashboard.totalBenchEmployees,
      },
      financialsOverview: {
        totalRevenue: financeDashboard.organizationSummary.totalRevenue,
        totalCost: financeDashboard.organizationSummary.totalCost,
        totalProfit: financeDashboard.organizationSummary.totalProfit,
        profitMarginPercentage: financeDashboard.organizationSummary.overallMarginPercentage,
        plannedBudget: financeDashboard.organizationSummary.totalPlannedBudget,
        remainingBudget: financeDashboard.organizationSummary.totalRemainingBudget,
      },
      forecastOverview: {
        horizon30Days: horizon30,
        horizon90Days: horizon90,
        topSkillGaps: skillGapAnalysis.skillGaps.filter((g) => g.hasGap).slice(0, 5),
      },
    };
  }
}

export const workforcePlanningService = new WorkforcePlanningService();
