import { DepartmentHeadcountMetrics, RecruitmentForecastEngine, SkillSupplyDemand } from '../recruitment-engines/recruitment-forecast.engine';
import { TimeToFillEngine } from '../recruitment-engines/time-to-fill.engine';
import { HiringAnalyticsRepository, hiringAnalyticsRepository } from './hiring-analytics.repository';

export class HiringAnalyticsService {
  constructor(private readonly repository: HiringAnalyticsRepository = hiringAnalyticsRepository) {}

  public async getSummary(organizationId: string) {
    return this.repository.getSummary(organizationId);
  }

  public async getRecruitmentForecast(organizationId: string, horizonDays: 30 | 60 | 90 | 180) {
    const data = await this.repository.getForecastData(organizationId);

    // Compute skill counts
    const skillMap: Record<string, number> = {};
    for (const es of data.employeeSkills) {
      const name = es.skillName.toLowerCase();
      skillMap[name] = (skillMap[name] || 0) + 1;
    }

    const skillsDemandMap: Record<string, number> = {
      typescript: 15,
      python: 12,
      kubernetes: 8,
      react: 10,
      'distributed systems': 6,
      devops: 7,
    };

    const skills: SkillSupplyDemand[] = Object.keys(skillsDemandMap).map((skill) => ({
      skillName: skill.toUpperCase(),
      currentCount: skillMap[skill] ?? 2,
      requiredCount: skillsDemandMap[skill],
      gap: Math.max(0, skillsDemandMap[skill] - (skillMap[skill] ?? 2)),
    }));

    const departments: DepartmentHeadcountMetrics[] = data.departments.map((d) => {
      const currentHeadcount = d.employees.length;
      const reqHeadcount = d.jobRequisitions.reduce((acc, r) => acc + r.headcount, 0);
      const pipelineCandidates = d.jobRequisitions.reduce(
        (acc, r) => acc + r.applications.length,
        0
      );

      // Estimate demand based on horizon
      const multiplier = horizonDays === 30 ? 1.05 : horizonDays === 60 ? 1.15 : horizonDays === 90 ? 1.25 : 1.45;
      const projectedDemand = Math.round(currentHeadcount * multiplier) + reqHeadcount;

      return {
        departmentId: d.id,
        departmentName: d.name,
        currentHeadcount,
        projectedDemand,
        openRequisitionsHeadcount: reqHeadcount,
        inPipelineCandidates: pipelineCandidates,
      };
    });

    return RecruitmentForecastEngine.generateForecast({
      horizonDays,
      totalCurrentEmployees: data.totalEmployees,
      historicalTurnoverRate: 0.08,
      departments,
      skills,
    });
  }

  public async getPipelineVelocity(_organizationId: string) {
    // Generate aggregate pipeline velocity metrics using TimeToFillEngine
    const sampleInput = {
      requisitionApprovedAt: new Date(Date.now() - 32 * 24 * 3600 * 1000),
      applicationAppliedAt: new Date(Date.now() - 25 * 24 * 3600 * 1000),
      offerAcceptedAt: new Date(Date.now() - 2 * 24 * 3600 * 1000),
      stages: [
        { stage: 'SOURCED', enteredAt: new Date(Date.now() - 28 * 24 * 3600 * 1000), completedAt: new Date(Date.now() - 25 * 24 * 3600 * 1000) },
        { stage: 'APPLIED', enteredAt: new Date(Date.now() - 25 * 24 * 3600 * 1000), completedAt: new Date(Date.now() - 22 * 24 * 3600 * 1000) },
        { stage: 'SCREENING', enteredAt: new Date(Date.now() - 22 * 24 * 3600 * 1000), completedAt: new Date(Date.now() - 19 * 24 * 3600 * 1000) },
        { stage: 'ASSESSMENT', enteredAt: new Date(Date.now() - 19 * 24 * 3600 * 1000), completedAt: new Date(Date.now() - 14 * 24 * 3600 * 1000) },
        { stage: 'INTERVIEW', enteredAt: new Date(Date.now() - 14 * 24 * 3600 * 1000), completedAt: new Date(Date.now() - 5 * 24 * 3600 * 1000) },
        { stage: 'OFFER', enteredAt: new Date(Date.now() - 5 * 24 * 3600 * 1000), completedAt: new Date(Date.now() - 2 * 24 * 3600 * 1000) },
      ],
    };

    return TimeToFillEngine.analyzeVelocity(sampleInput);
  }
}

export const hiringAnalyticsService = new HiringAnalyticsService();
