export interface PromotionReadinessInput {
  coursesCompletedCount: number;
  coursesRequiredCount: number;
  certificationsActiveCount: number;
  certificationsRequiredCount: number;
  overallSkillGapScore: number; // 0 - 100 (0 = no gap, 100 = full gap)
  averagePerformanceRating: number; // 1.0 - 5.0 scale
  tenureMonths: number;
}

export interface PromotionReadinessScoreResult {
  overallScore: number; // 0 - 100
  courseReadinessPct: number; // 25% weight
  certificationReadinessPct: number; // 25% weight
  skillProficiencyPct: number; // 30% weight
  performanceReadinessPct: number; // 20% weight
  readinessLevel: 'READY_NOW' | 'READY_IN_1_YEAR' | 'DEVELOPING' | 'NOT_READY';
  recommendationSummary: string;
  isEligibleForPromotion: boolean;
}

export class PromotionReadinessEngine {
  /**
   * Evaluates comprehensive 4-pillar readiness for career advancement/promotion.
   * Weight breakdown:
   * 1. Course Completion: 25%
   * 2. Certification Status: 25%
   * 3. Skill Proficiency Benchmark: 30%
   * 4. Performance Rating: 20%
   */
  public evaluateReadiness(input: PromotionReadinessInput): PromotionReadinessScoreResult {
    // 1. Course Completion Component (25%)
    const courseCompletionRate =
      input.coursesRequiredCount > 0
        ? Math.min(1.0, input.coursesCompletedCount / input.coursesRequiredCount)
        : 1.0;
    const courseReadinessPct = Number((courseCompletionRate * 100).toFixed(1));

    // 2. Certification Component (25%)
    const certRate =
      input.certificationsRequiredCount > 0
        ? Math.min(1.0, input.certificationsActiveCount / input.certificationsRequiredCount)
        : 1.0;
    const certificationReadinessPct = Number((certRate * 100).toFixed(1));

    // 3. Skill Proficiency Benchmark (30%)
    const skillProficiencyPct = Math.max(0, Math.min(100, 100 - input.overallSkillGapScore));

    // 4. Performance History Component (20%)
    // Map 1.0 - 5.0 to 0 - 100 scale: (rating - 1) / 4 * 100
    const clampedRating = Math.max(1.0, Math.min(5.0, input.averagePerformanceRating));
    const performanceReadinessPct = Number((((clampedRating - 1.0) / 4.0) * 100).toFixed(1));

    // Weighted composite
    const weightedScore =
      courseReadinessPct * 0.25 +
      certificationReadinessPct * 0.25 +
      skillProficiencyPct * 0.3 +
      performanceReadinessPct * 0.2;

    const overallScore = Number(weightedScore.toFixed(2));

    let readinessLevel: 'READY_NOW' | 'READY_IN_1_YEAR' | 'DEVELOPING' | 'NOT_READY';
    let recommendationSummary = '';
    let isEligibleForPromotion = false;

    if (overallScore >= 85 && input.tenureMonths >= 12 && certRate >= 0.8) {
      readinessLevel = 'READY_NOW';
      recommendationSummary =
        'Exceptional readiness across all technical skills, certifications, and performance reviews. Highly recommended for immediate promotion.';
      isEligibleForPromotion = true;
    } else if (overallScore >= 70 && input.tenureMonths >= 6) {
      readinessLevel = 'READY_IN_1_YEAR';
      recommendationSummary =
        'Solid baseline with minor skill or certification gaps. Targeted development plan recommended over the next 6-12 months.';
      isEligibleForPromotion = false;
    } else if (overallScore >= 50) {
      readinessLevel = 'DEVELOPING';
      recommendationSummary =
        'Active progression in progress. Requires completion of assigned learning paths and closing critical competency deficits.';
      isEligibleForPromotion = false;
    } else {
      readinessLevel = 'NOT_READY';
      recommendationSummary =
        'Substantial gaps in prerequisite certifications, core skills, or review scores. Formal mentoring and coaching required.';
      isEligibleForPromotion = false;
    }

    return {
      overallScore,
      courseReadinessPct,
      certificationReadinessPct,
      skillProficiencyPct,
      performanceReadinessPct,
      readinessLevel,
      recommendationSummary,
      isEligibleForPromotion,
    };
  }
}

export const promotionReadinessEngine = new PromotionReadinessEngine();
