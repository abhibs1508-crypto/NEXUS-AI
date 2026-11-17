/**
 * NEXUS AI - Succession Readiness Engine
 * Leadership Pipeline Assessment, 9-Box Integration & Role Vacancy Risk Index
 */

export type SuccessionReadinessTier =
  | 'READY_NOW'
  | 'READY_IN_1_YEAR'
  | 'READY_IN_2_YEARS'
  | 'HIGH_POTENTIAL_FUTURE';

export interface SuccessorCandidateEvaluationInput {
  employeeId: string;
  employeeName?: string;
  performanceRating: number; // 1.0 - 5.0
  potentialRating: number; // 1.0 - 5.0
  tenureMonths: number;
  skillMatchPercentage: number; // 0 - 100
  leadershipScore?: number; // 0 - 100
}

export interface SuccessorReadinessScoreResult {
  employeeId: string;
  readinessScore: number; // 0 - 100
  readinessTier: SuccessionReadinessTier;
  competencyCoveragePercentage: number;
  gapSummary: string[];
  isViableSuccessor: boolean;
}

export interface RoleVacancyRiskInput {
  roleCriticality: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  incumbentAttritionRisk: 'HIGH' | 'MEDIUM' | 'LOW';
  successors: SuccessorReadinessScoreResult[];
}

export interface RoleVacancyRiskResult {
  riskScore: number; // 0 - 100 (higher = greater risk)
  overallRiskLevel: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  readyNowCount: number;
  pipelineDepth: number;
  mitigationRecommendation: string;
}

export class SuccessionReadinessEngine {
  /**
   * Computes successor readiness score and readiness tier
   */
  public static evaluateCandidate(
    input: SuccessorCandidateEvaluationInput
  ): SuccessorReadinessScoreResult {
    const perfFactor = (Math.max(1, Math.min(5, input.performanceRating)) / 5) * 100;
    const potFactor = (Math.max(1, Math.min(5, input.potentialRating)) / 5) * 100;
    const skillFactor = Math.max(0, Math.min(100, input.skillMatchPercentage));
    const leadershipFactor = Math.max(0, Math.min(100, input.leadershipScore ?? skillFactor));
    const tenureFactor = Math.min(100, (Math.max(0, input.tenureMonths) / 24) * 100);

    // Weighted readiness algorithm:
    // Performance: 30%, Skills: 30%, Potential: 20%, Leadership: 10%, Tenure: 10%
    const readinessScore = Math.round(
      perfFactor * 0.3 +
        skillFactor * 0.3 +
        potFactor * 0.2 +
        leadershipFactor * 0.1 +
        tenureFactor * 0.1
    );

    const gaps: string[] = [];
    if (input.performanceRating < 3.5) gaps.push('Needs performance improvement');
    if (input.skillMatchPercentage < 75) gaps.push('Critical skill gaps exist');
    if (input.tenureMonths < 12) gaps.push('Limited organizational tenure');

    let readinessTier: SuccessionReadinessTier;
    if (readinessScore >= 85 && input.performanceRating >= 4.0 && skillFactor >= 80) {
      readinessTier = 'READY_NOW';
    } else if (readinessScore >= 70 && input.performanceRating >= 3.2 && skillFactor >= 65) {
      readinessTier = 'READY_IN_1_YEAR';
    } else if (readinessScore >= 55) {
      readinessTier = 'READY_IN_2_YEARS';
    } else {
      readinessTier = 'HIGH_POTENTIAL_FUTURE';
    }

    return {
      employeeId: input.employeeId,
      readinessScore,
      readinessTier,
      competencyCoveragePercentage: skillFactor,
      gapSummary: gaps,
      isViableSuccessor: readinessTier === 'READY_NOW' || readinessTier === 'READY_IN_1_YEAR',
    };
  }

  /**
   * Assesses overall vacancy risk for a critical designation
   */
  public static calculateVacancyRisk(input: RoleVacancyRiskInput): RoleVacancyRiskResult {
    const readyNowCount = input.successors.filter((s) => s.readinessTier === 'READY_NOW').length;
    const ready1YearCount = input.successors.filter((s) => s.readinessTier === 'READY_IN_1_YEAR').length;
    const pipelineDepth = input.successors.length;

    let baseRisk: number;
    switch (input.incumbentAttritionRisk) {
      case 'HIGH':
        baseRisk = 80;
        break;
      case 'MEDIUM':
        baseRisk = 50;
        break;
      default:
        baseRisk = 20;
    }

    // Criticality multiplier
    const criticalityMultiplier =
      input.roleCriticality === 'CRITICAL' ? 1.3 : input.roleCriticality === 'HIGH' ? 1.1 : 0.9;

    // Succession buffer discount
    let bufferDiscount = 0;
    if (readyNowCount >= 2) bufferDiscount = 50;
    else if (readyNowCount === 1) bufferDiscount = 35;
    else if (ready1YearCount >= 2) bufferDiscount = 20;
    else if (ready1YearCount === 1) bufferDiscount = 10;

    const riskScore = Math.max(
      0,
      Math.min(100, Math.round(baseRisk * criticalityMultiplier - bufferDiscount))
    );

    let overallRiskLevel: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
    let mitigationRecommendation: string;

    if (riskScore >= 75) {
      overallRiskLevel = 'CRITICAL';
      mitigationRecommendation =
        'Immediate external and internal sourcing required; role has high vacancy probability with zero Ready-Now successors.';
    } else if (riskScore >= 50) {
      overallRiskLevel = 'HIGH';
      mitigationRecommendation =
        'Accelerate development plan for 1-year successors and maintain active external candidate pipeline.';
    } else if (riskScore >= 25) {
      overallRiskLevel = 'MEDIUM';
      mitigationRecommendation =
        'Succession pipeline is healthy; review quarterly milestones and retention incentives for incumbent.';
    } else {
      overallRiskLevel = 'LOW';
      mitigationRecommendation = 'Fully resilient pipeline with multiple ready successors.';
    }

    return {
      riskScore,
      overallRiskLevel,
      readyNowCount,
      pipelineDepth,
      mitigationRecommendation,
    };
  }
}
