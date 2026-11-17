import { PulseCadence } from '@prisma/client';

export interface PulseCampaignEvaluationInput {
  cadence: PulseCadence;
  lastSentAt?: Date | null;
  scores: number[];
  previousPeriodScores?: number[];
}

export interface PulseCampaignEvaluationOutput {
  averageScore: number; // e.g. 1 to 5 or 1 to 10
  normalizedScore: number; // 0 to 100
  totalResponses: number;
  sentimentBreakdown: {
    positive: number;
    neutral: number;
    negative: number;
  };
  trend: 'IMPROVING' | 'STABLE' | 'DECLINING';
  deltaScore: number;
  nextScheduledAt: Date;
}

export class PulseSurveyEngine {
  /**
   * Compute next dispatch timestamp based on cadence
   */
  public calculateNextScheduledDate(cadence: PulseCadence, fromDate: Date = new Date()): Date {
    const nextDate = new Date(fromDate);
    switch (cadence) {
      case PulseCadence.WEEKLY:
        nextDate.setDate(nextDate.getDate() + 7);
        break;
      case PulseCadence.MONTHLY:
        nextDate.setMonth(nextDate.getMonth() + 1);
        break;
      case PulseCadence.QUARTERLY:
        nextDate.setMonth(nextDate.getMonth() + 3);
        break;
    }
    return nextDate;
  }

  /**
   * Classify response score to sentiment label
   */
  public classifySentiment(score: number, maxScale: number = 5): 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE' {
    const threshold = score / maxScale;
    if (threshold >= 0.75) return 'POSITIVE';
    if (threshold >= 0.50) return 'NEUTRAL';
    return 'NEGATIVE';
  }

  /**
   * Evaluate pulse campaign responses and compute trend
   */
  public evaluateCampaign(input: PulseCampaignEvaluationInput): PulseCampaignEvaluationOutput {
    const totalResponses = input.scores.length;

    let averageScore = 0;
    let normalizedScore = 0;
    const sentimentBreakdown = { positive: 0, neutral: 0, negative: 0 };

    if (totalResponses > 0) {
      const sum = input.scores.reduce((acc, s) => acc + s, 0);
      averageScore = Math.round((sum / totalResponses) * 10) / 10;
      // Assume 5-point scale if scores <= 5, else 10-point scale
      const maxScale = Math.max(...input.scores) <= 5 ? 5 : 10;
      normalizedScore = Math.round((averageScore / maxScale) * 100);

      for (const score of input.scores) {
        const sentiment = this.classifySentiment(score, maxScale);
        if (sentiment === 'POSITIVE') sentimentBreakdown.positive += 1;
        else if (sentiment === 'NEUTRAL') sentimentBreakdown.neutral += 1;
        else sentimentBreakdown.negative += 1;
      }
    }

    // Previous period comparison
    let deltaScore = 0;
    let trend: 'IMPROVING' | 'STABLE' | 'DECLINING' = 'STABLE';

    if (input.previousPeriodScores && input.previousPeriodScores.length > 0) {
      const prevSum = input.previousPeriodScores.reduce((acc, s) => acc + s, 0);
      const prevAvg = prevSum / input.previousPeriodScores.length;
      deltaScore = Math.round((averageScore - prevAvg) * 10) / 10;

      if (deltaScore > 0.2) {
        trend = 'IMPROVING';
      } else if (deltaScore < -0.2) {
        trend = 'DECLINING';
      }
    }

    const nextScheduledAt = this.calculateNextScheduledDate(input.cadence, input.lastSentAt || new Date());

    return {
      averageScore,
      normalizedScore,
      totalResponses,
      sentimentBreakdown,
      trend,
      deltaScore,
      nextScheduledAt,
    };
  }
}

export const pulseSurveyEngine = new PulseSurveyEngine();
