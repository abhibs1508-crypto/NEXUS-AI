/**
 * NEXUS AI - Interview Consensus Engine
 * Multi-Panelist Scorecard Aggregation, Dissent Detection & Hiring Recommendation Index
 */

export type InterviewRecommendationType =
  | 'STRONG_HIRE'
  | 'HIRE'
  | 'LEAN_HIRE'
  | 'LEAN_NO_HIRE'
  | 'NO_HIRE'
  | 'STRONG_NO_HIRE';

export interface PanelFeedbackInput {
  panelMemberId: string;
  panelMemberName?: string;
  isLead?: boolean;
  recommendation: InterviewRecommendationType;
  technicalRating: number;
  communicationRating: number;
  problemSolvingRating: number;
  cultureFitRating: number;
  overallRating: number;
  comments?: string;
}

export interface ConsensusEvaluationResult {
  totalFeedbacks: number;
  averageTechnicalRating: number;
  averageCommunicationRating: number;
  averageProblemSolvingRating: number;
  averageCultureFitRating: number;
  averageOverallRating: number;
  weightedScore: number;
  consensusScore: number; // 0 - 100
  consensusIndex: number; // 0.0 (high conflict) - 1.0 (unanimous)
  hasDissent: boolean;
  dissentDetails?: string;
  normalizedRecommendation: InterviewRecommendationType;
  hiringDecision: 'STRONG_RECOMMEND' | 'RECOMMEND' | 'NEUTRAL_REVIEW' | 'DO_NOT_HIRE';
  recommendationCounts: Record<InterviewRecommendationType, number>;
}

const RECOMMENDATION_WEIGHTS: Record<InterviewRecommendationType, number> = {
  STRONG_HIRE: 2.0,
  HIRE: 1.0,
  LEAN_HIRE: 0.5,
  LEAN_NO_HIRE: -0.5,
  NO_HIRE: -1.0,
  STRONG_NO_HIRE: -2.0,
};

export class InterviewConsensusEngine {
  public static evaluateConsensus(feedbacks: PanelFeedbackInput[]): ConsensusEvaluationResult {
    const total = feedbacks.length;
    const recommendationCounts: Record<InterviewRecommendationType, number> = {
      STRONG_HIRE: 0,
      HIRE: 0,
      LEAN_HIRE: 0,
      LEAN_NO_HIRE: 0,
      NO_HIRE: 0,
      STRONG_NO_HIRE: 0,
    };

    if (total === 0) {
      return {
        totalFeedbacks: 0,
        averageTechnicalRating: 0,
        averageCommunicationRating: 0,
        averageProblemSolvingRating: 0,
        averageCultureFitRating: 0,
        averageOverallRating: 0,
        weightedScore: 0,
        consensusScore: 0,
        consensusIndex: 1.0,
        hasDissent: false,
        normalizedRecommendation: 'LEAN_NO_HIRE',
        hiringDecision: 'NEUTRAL_REVIEW',
        recommendationCounts,
      };
    }

    let sumTech = 0;
    let sumComm = 0;
    let sumProblem = 0;
    let sumCulture = 0;
    let sumOverall = 0;
    let sumRecWeight = 0;
    let totalWeight = 0;

    const overallRatings: number[] = [];

    for (const fb of feedbacks) {
      recommendationCounts[fb.recommendation] = (recommendationCounts[fb.recommendation] || 0) + 1;
      const weightMultiplier = fb.isLead ? 1.5 : 1.0;
      totalWeight += weightMultiplier;

      sumTech += fb.technicalRating * weightMultiplier;
      sumComm += fb.communicationRating * weightMultiplier;
      sumProblem += fb.problemSolvingRating * weightMultiplier;
      sumCulture += fb.cultureFitRating * weightMultiplier;
      sumOverall += fb.overallRating * weightMultiplier;

      sumRecWeight += RECOMMENDATION_WEIGHTS[fb.recommendation] * weightMultiplier;
      overallRatings.push(fb.overallRating);
    }

    const averageTechnicalRating = Math.round((sumTech / totalWeight) * 100) / 100;
    const averageCommunicationRating = Math.round((sumComm / totalWeight) * 100) / 100;
    const averageProblemSolvingRating = Math.round((sumProblem / totalWeight) * 100) / 100;
    const averageCultureFitRating = Math.round((sumCulture / totalWeight) * 100) / 100;
    const averageOverallRating = Math.round((sumOverall / totalWeight) * 100) / 100;

    // Standard deviation of overall ratings
    const mean = averageOverallRating;
    const variance =
      overallRatings.reduce((acc, r) => acc + Math.pow(r - mean, 2), 0) / total;
    const stdDev = Math.sqrt(variance);

    // Consensus index: 1.0 when variance is 0, decaying as stdDev increases (max rating range is 4: 1 to 5)
    const consensusIndex = Math.max(0, Math.round((1 - stdDev / 2.5) * 100) / 100);

    // Dissent detection: check for strong conflicting recommendations
    const hasStrongHire = recommendationCounts.STRONG_HIRE > 0 || recommendationCounts.HIRE > 0;
    const hasStrongNoHire =
      recommendationCounts.STRONG_NO_HIRE > 0 || recommendationCounts.NO_HIRE > 0;
    const hasDissent = hasStrongHire && hasStrongNoHire;

    let dissentDetails: string | undefined;
    if (hasDissent) {
      dissentDetails = `Divergence detected: ${recommendationCounts.STRONG_HIRE + recommendationCounts.HIRE} panelist(s) recommended Hire while ${recommendationCounts.STRONG_NO_HIRE + recommendationCounts.NO_HIRE} recommended No Hire.`;
    }

    // Normalized Recommendation calculation
    const normalizedRecScore = sumRecWeight / totalWeight;
    let normalizedRecommendation: InterviewRecommendationType;
    if (normalizedRecScore >= 1.5) {
      normalizedRecommendation = 'STRONG_HIRE';
    } else if (normalizedRecScore >= 0.75) {
      normalizedRecommendation = 'HIRE';
    } else if (normalizedRecScore >= 0.1) {
      normalizedRecommendation = 'LEAN_HIRE';
    } else if (normalizedRecScore >= -0.5) {
      normalizedRecommendation = 'LEAN_NO_HIRE';
    } else if (normalizedRecScore >= -1.25) {
      normalizedRecommendation = 'NO_HIRE';
    } else {
      normalizedRecommendation = 'STRONG_NO_HIRE';
    }

    // Consensus score (0 - 100) based on ratings (40%), recommendation sign (40%), and consensus agreement (20%)
    const ratingScore = (averageOverallRating / 5) * 100;
    const recScoreFactor = Math.max(0, Math.min(100, ((normalizedRecScore + 2) / 4) * 100));
    const consensusScore = Math.round(
      ratingScore * 0.4 + recScoreFactor * 0.4 + consensusIndex * 100 * 0.2
    );

    // Decision
    let hiringDecision: 'STRONG_RECOMMEND' | 'RECOMMEND' | 'NEUTRAL_REVIEW' | 'DO_NOT_HIRE';
    if (normalizedRecommendation === 'STRONG_HIRE' && !hasDissent && consensusScore >= 80) {
      hiringDecision = 'STRONG_RECOMMEND';
    } else if (
      (normalizedRecommendation === 'HIRE' || normalizedRecommendation === 'STRONG_HIRE') &&
      consensusScore >= 65
    ) {
      hiringDecision = 'RECOMMEND';
    } else if (hasDissent || normalizedRecommendation === 'LEAN_HIRE' || normalizedRecommendation === 'LEAN_NO_HIRE') {
      hiringDecision = 'NEUTRAL_REVIEW';
    } else {
      hiringDecision = 'DO_NOT_HIRE';
    }

    return {
      totalFeedbacks: total,
      averageTechnicalRating,
      averageCommunicationRating,
      averageProblemSolvingRating,
      averageCultureFitRating,
      averageOverallRating,
      weightedScore: averageOverallRating,
      consensusScore,
      consensusIndex,
      hasDissent,
      dissentDetails,
      normalizedRecommendation,
      hiringDecision,
      recommendationCounts,
    };
  }
}
