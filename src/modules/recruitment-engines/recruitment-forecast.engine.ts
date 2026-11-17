/**
 * NEXUS AI - Recruitment Forecast Engine
 * Predictive Headcount Demand, Skill Gap Synthesis & Automated Job Requisition Suggestions
 */

export interface DepartmentHeadcountMetrics {
  departmentId: string;
  departmentName: string;
  currentHeadcount: number;
  projectedDemand: number;
  openRequisitionsHeadcount: number;
  inPipelineCandidates: number;
}

export interface SkillSupplyDemand {
  skillName: string;
  currentCount: number;
  requiredCount: number;
  gap: number;
}

export interface RecruitmentForecastInput {
  horizonDays: 30 | 60 | 90 | 180;
  totalCurrentEmployees: number;
  historicalTurnoverRate: number; // e.g. 0.08 = 8% annual
  departments: DepartmentHeadcountMetrics[];
  skills: SkillSupplyDemand[];
}

export interface SuggestedRequisition {
  departmentId: string;
  departmentName: string;
  suggestedTitle: string;
  requiredHeadcount: number;
  primarySkill: string;
  urgency: 'HIGH' | 'MEDIUM' | 'LOW';
  targetDays: number;
}

export interface RecruitmentForecastOutput {
  horizonDays: number;
  totalCurrentHeadcount: number;
  totalProjectedDemand: number;
  totalGrossDeficit: number;
  totalNetHiringNeeded: number;
  projectedAttrition: number;
  departmentForecasts: Array<{
    departmentId: string;
    departmentName: string;
    currentHeadcount: number;
    projectedDemand: number;
    netGap: number;
    urgency: 'HIGH' | 'MEDIUM' | 'LOW';
  }>;
  skillGaps: Array<{
    skillName: string;
    currentSupply: number;
    projectedDemand: number;
    deficit: number;
    priority: 'CRITICAL' | 'MODERATE' | 'SUFFICIENT';
  }>;
  suggestedRequisitions: SuggestedRequisition[];
}

export class RecruitmentForecastEngine {
  public static generateForecast(input: RecruitmentForecastInput): RecruitmentForecastOutput {
    const horizonFractionOfYear = input.horizonDays / 365;
    // Expected attrition during horizon
    const projectedAttrition = Math.round(
      input.totalCurrentEmployees * input.historicalTurnoverRate * horizonFractionOfYear
    );

    let totalProjectedDemand = 0;
    let totalCurrentHeadcount = 0;
    let totalPipelineCover = 0;

    const departmentForecasts = input.departments.map((dept) => {
      totalCurrentHeadcount += dept.currentHeadcount;
      totalProjectedDemand += dept.projectedDemand;
      totalPipelineCover += dept.openRequisitionsHeadcount + Math.round(dept.inPipelineCandidates * 0.4);

      // Net Gap = Demand - (Current + OpenReqs + 40% conversion of pipeline)
      const pipelineCredit = dept.openRequisitionsHeadcount + Math.round(dept.inPipelineCandidates * 0.4);
      const grossGap = dept.projectedDemand - dept.currentHeadcount;
      const netGap = Math.max(0, grossGap - pipelineCredit);

      let urgency: 'HIGH' | 'MEDIUM' | 'LOW' = 'LOW';
      if (netGap >= 5 || (dept.currentHeadcount > 0 && netGap / dept.currentHeadcount >= 0.25)) {
        urgency = 'HIGH';
      } else if (netGap > 0) {
        urgency = 'MEDIUM';
      }

      return {
        departmentId: dept.departmentId,
        departmentName: dept.departmentName,
        currentHeadcount: dept.currentHeadcount,
        projectedDemand: dept.projectedDemand,
        netGap,
        urgency,
      };
    });

    const totalGrossDeficit = Math.max(0, totalProjectedDemand - totalCurrentHeadcount);
    const totalNetHiringNeeded = Math.max(0, totalGrossDeficit + projectedAttrition - totalPipelineCover);

    // Skill Gap evaluation
    const skillGaps = input.skills.map((s) => {
      const deficit = Math.max(0, s.requiredCount - s.currentCount);
      let priority: 'CRITICAL' | 'MODERATE' | 'SUFFICIENT' = 'SUFFICIENT';
      if (deficit >= 5 || (s.currentCount === 0 && deficit > 0)) {
        priority = 'CRITICAL';
      } else if (deficit > 0) {
        priority = 'MODERATE';
      }
      return {
        skillName: s.skillName,
        currentSupply: s.currentCount,
        projectedDemand: s.requiredCount,
        deficit,
        priority,
      };
    });

    // Generate suggested requisitions from department deficits and skill gaps
    const suggestedRequisitions: SuggestedRequisition[] = [];
    for (const df of departmentForecasts.filter((d) => d.netGap > 0)) {
      // Find top skill deficit for department or fallback
      const topSkill = skillGaps.find((s) => s.priority === 'CRITICAL' || s.priority === 'MODERATE')?.skillName ?? 'Generalist';
      suggestedRequisitions.push({
        departmentId: df.departmentId,
        departmentName: df.departmentName,
        suggestedTitle: `${df.departmentName} Specialist (${topSkill})`,
        requiredHeadcount: df.netGap,
        primarySkill: topSkill,
        urgency: df.urgency,
        targetDays: input.horizonDays,
      });
    }

    return {
      horizonDays: input.horizonDays,
      totalCurrentHeadcount,
      totalProjectedDemand,
      totalGrossDeficit,
      totalNetHiringNeeded,
      projectedAttrition,
      departmentForecasts,
      skillGaps,
      suggestedRequisitions,
    };
  }
}
