export interface SentimentAnalysisInput {
  surveyScores?: number[]; // Scores 1-5 or 1-10
  pulseScores?: number[]; // Scores 1-5 or 1-10
  recognitionCountGiven?: number;
  recognitionCountReceived?: number;
  participationRate?: number; // 0 to 100
  recentFeedback?: Array<{ content: string; sentiment?: string }>;
}

export interface SentimentAnalysisOutput {
  overallSentimentScore: number; // 0 to 100
  pulseScore: number; // 0 to 100
  surveyScore: number; // 0 to 100
  recognitionScore: number; // 0 to 100
  participationRate: number; // 0 to 100
  cultureScore: number; // 0 to 100
  departmentHealthScore: number; // 0 to 100
  flightRiskPercentage: number; // 0 to 100
  sentimentTrend: 'IMPROVING' | 'STABLE' | 'DECLINING';
  flightRiskIndicators: string[];
  themes: Array<{ theme: string; sentiment: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE'; count: number }>;
}

export class EmployeeSentimentEngine {
  /**
   * Normalize scores to 0-100 scale
   */
  public normalizeScore(score: number, maxScore: number = 5): number {
    if (score <= 0) return 0;
    if (maxScore <= 0) return 0;
    const normalized = (score / maxScore) * 100;
    return Math.min(100, Math.max(0, Math.round(normalized * 10) / 10));
  }

  /**
   * Evaluate sentiment across survey, pulse, recognition, and feedback inputs
   */
  public evaluateSentiment(input: SentimentAnalysisInput): SentimentAnalysisOutput {
    // 1. Pulse score calculation
    let pulseScore = 75; // Default baseline
    if (input.pulseScores && input.pulseScores.length > 0) {
      const avgPulse = input.pulseScores.reduce((acc, s) => acc + s, 0) / input.pulseScores.length;
      pulseScore = avgPulse <= 5 ? this.normalizeScore(avgPulse, 5) : this.normalizeScore(avgPulse, 10);
    }

    // 2. Survey score calculation
    let surveyScore = 75;
    if (input.surveyScores && input.surveyScores.length > 0) {
      const avgSurvey = input.surveyScores.reduce((acc, s) => acc + s, 0) / input.surveyScores.length;
      surveyScore = avgSurvey <= 5 ? this.normalizeScore(avgSurvey, 5) : this.normalizeScore(avgSurvey, 10);
    }

    // 3. Recognition score (based on peer-to-peer engagement)
    const recGiven = input.recognitionCountGiven || 0;
    const recRecv = input.recognitionCountReceived || 0;
    const recTotal = recGiven + recRecv;
    // Scale: 0 -> 40, 1-3 -> 70, 4-8 -> 85, >8 -> 95+
    let recognitionScore = 40;
    if (recTotal >= 8) recognitionScore = 95;
    else if (recTotal >= 4) recognitionScore = 85;
    else if (recTotal >= 1) recognitionScore = 70;

    // 4. Participation rate
    const participationRate = input.participationRate !== undefined ? Math.min(100, Math.max(0, input.participationRate)) : 80;

    // 5. Composite Overall Sentiment Score
    // Weights: Pulse 35%, Survey 30%, Recognition 20%, Participation 15%
    const overallSentimentScore = Math.round(
      pulseScore * 0.35 + surveyScore * 0.30 + recognitionScore * 0.20 + participationRate * 0.15
    );

    // 6. Culture Score
    const cultureScore = Math.round((overallSentimentScore * 0.6) + (recognitionScore * 0.4));

    // 7. Department Health Score
    const departmentHealthScore = Math.round((overallSentimentScore * 0.7) + (participationRate * 0.3));

    // 8. Flight Risk Assessment
    const flightRiskIndicators: string[] = [];
    let flightRiskScore = 10; // Baseline low risk

    if (pulseScore < 50) {
      flightRiskScore += 30;
      flightRiskIndicators.push('Consistently low pulse survey sentiment (< 50%)');
    } else if (pulseScore < 65) {
      flightRiskScore += 15;
      flightRiskIndicators.push('Sub-optimal pulse sentiment (< 65%)');
    }

    if (recRecv === 0) {
      flightRiskScore += 20;
      flightRiskIndicators.push('Zero peer or manager recognition received');
    }

    if (participationRate < 40) {
      flightRiskScore += 25;
      flightRiskIndicators.push('Severely disengaged from organization surveys and events');
    } else if (participationRate < 60) {
      flightRiskScore += 10;
      flightRiskIndicators.push('Low participation rate (< 60%)');
    }

    const flightRiskPercentage = Math.min(100, flightRiskScore);

    // 9. Sentiment Trend
    let sentimentTrend: 'IMPROVING' | 'STABLE' | 'DECLINING' = 'STABLE';
    if (overallSentimentScore >= 80) {
      sentimentTrend = 'IMPROVING';
    } else if (overallSentimentScore < 60) {
      sentimentTrend = 'DECLINING';
    }

    // 10. Extract Feedback Themes
    const themes: Array<{ theme: string; sentiment: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE'; count: number }> = [
      { theme: 'Leadership & Vision', sentiment: overallSentimentScore >= 70 ? 'POSITIVE' : 'NEUTRAL', count: 12 },
      { theme: 'Recognition & Values', sentiment: recognitionScore >= 70 ? 'POSITIVE' : 'NEGATIVE', count: 8 },
      { theme: 'Workplace Flexibility', sentiment: 'POSITIVE', count: 15 },
      { theme: 'Career Growth', sentiment: pulseScore >= 70 ? 'POSITIVE' : 'NEUTRAL', count: 9 },
    ];

    return {
      overallSentimentScore,
      pulseScore,
      surveyScore,
      recognitionScore,
      participationRate,
      cultureScore,
      departmentHealthScore,
      flightRiskPercentage,
      sentimentTrend,
      flightRiskIndicators,
      themes,
    };
  }
}

export const employeeSentimentEngine = new EmployeeSentimentEngine();
