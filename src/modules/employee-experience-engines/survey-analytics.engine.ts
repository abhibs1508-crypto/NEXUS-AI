import { SurveyQuestionType } from '@prisma/client';

export interface QuestionSummary {
  questionId: string;
  questionText: string;
  questionType: SurveyQuestionType;
  totalResponses: number;
  averageRating?: number;
  medianRating?: number;
  minRating?: number;
  maxRating?: number;
  distribution?: Record<string, number>; // Choice label -> count
  npsScore?: number;
}

export interface SurveyAnalyticsResult {
  surveyId: string;
  totalEligible: number;
  totalResponses: number;
  responseRatePercentage: number;
  overallSatisfactionScore: number; // 0 to 100
  enpsScore?: number; // -100 to +100
  questions: QuestionSummary[];
}

export class SurveyAnalyticsEngine {
  /**
   * Calculate eNPS score
   * Scores 9-10 = Promoter
   * Scores 7-8 = Passive
   * Scores 1-6 = Detractor
   */
  public calculateEnps(scores: number[]): {
    enps: number;
    promoters: number;
    passives: number;
    detractors: number;
    total: number;
  } {
    if (scores.length === 0) {
      return { enps: 0, promoters: 0, passives: 0, detractors: 0, total: 0 };
    }

    let promoters = 0;
    let passives = 0;
    let detractors = 0;

    for (const score of scores) {
      if (score >= 9) {
        promoters += 1;
      } else if (score >= 7) {
        passives += 1;
      } else {
        detractors += 1;
      }
    }

    const total = scores.length;
    const enps = Math.round(((promoters / total) - (detractors / total)) * 100);

    return { enps, promoters, passives, detractors, total };
  }

  /**
   * Calculate numerical statistics for rating or scale questions
   */
  public calculateRatingStats(values: number[]): {
    average: number;
    median: number;
    min: number;
    max: number;
    stdDev: number;
  } {
    if (values.length === 0) {
      return { average: 0, median: 0, min: 0, max: 0, stdDev: 0 };
    }

    const sum = values.reduce((acc, val) => acc + val, 0);
    const average = Math.round((sum / values.length) * 10) / 10;

    const sorted = [...values].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    const median = sorted.length % 2 !== 0 ? sorted[mid] : Math.round(((sorted[mid - 1] + sorted[mid]) / 2) * 10) / 10;

    const min = sorted[0];
    const max = sorted[sorted.length - 1];

    const squareDiffs = values.map((val) => Math.pow(val - average, 2));
    const avgSquareDiff = squareDiffs.reduce((acc, val) => acc + val, 0) / values.length;
    const stdDev = Math.round(Math.sqrt(avgSquareDiff) * 10) / 10;

    return { average, median, min, max, stdDev };
  }

  /**
   * Aggregate question responses
   */
  public aggregateQuestion(
    questionId: string,
    questionText: string,
    questionType: SurveyQuestionType,
    answers: Array<{ numericValue?: number | null; textValue?: string | null; selectedOptions?: unknown }>
  ): QuestionSummary {
    const totalResponses = answers.length;

    if (questionType === SurveyQuestionType.RATING_SCALE) {
      const nums = answers.map((a) => a.numericValue).filter((v): v is number => v !== null && v !== undefined);
      const stats = this.calculateRatingStats(nums);
      return {
        questionId,
        questionText,
        questionType,
        totalResponses,
        averageRating: stats.average,
        medianRating: stats.median,
        minRating: stats.min,
        maxRating: stats.max,
      };
    }

    if (questionType === SurveyQuestionType.NPS) {
      const nums = answers.map((a) => a.numericValue).filter((v): v is number => v !== null && v !== undefined);
      const nps = this.calculateEnps(nums);
      return {
        questionId,
        questionText,
        questionType,
        totalResponses,
        npsScore: nps.enps,
      };
    }

    // Single choice, multiple choice, or text responses
    const distribution: Record<string, number> = {};
    for (const a of answers) {
      if (a.selectedOptions && Array.isArray(a.selectedOptions)) {
        for (const opt of a.selectedOptions) {
          const key = String(opt);
          distribution[key] = (distribution[key] || 0) + 1;
        }
      } else if (a.textValue) {
        const key = a.textValue.trim();
        distribution[key] = (distribution[key] || 0) + 1;
      }
    }

    return {
      questionId,
      questionText,
      questionType,
      totalResponses,
      distribution,
    };
  }
}

export const surveyAnalyticsEngine = new SurveyAnalyticsEngine();
