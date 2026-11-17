import { EmployeeSentimentSnapshot } from '@prisma/client';
import { employeeSentimentEngine } from '../employee-experience-engines/employee-sentiment.engine';
import { employeeSentimentRepository, EmployeeSentimentRepository } from './employee-sentiment.repository';

export class EmployeeSentimentService {
  constructor(private readonly repository: EmployeeSentimentRepository = employeeSentimentRepository) {}

  public async generateSnapshot(
    organizationId: string,
    departmentId?: string
  ): Promise<EmployeeSentimentSnapshot> {
    const metrics = await this.repository.getAggregatedMetrics(organizationId);

    const evaluation = employeeSentimentEngine.evaluateSentiment({
      pulseScores: metrics.pulseScores,
      surveyScores: metrics.surveyScores,
      recognitionCountGiven: metrics.recognitionCountGiven,
      recognitionCountReceived: metrics.recognitionCountReceived,
      participationRate: 85,
    });

    return this.repository.createSnapshot(organizationId, {
      departmentId: departmentId || null,
      snapshotDate: new Date(),
      overallSentimentScore: evaluation.overallSentimentScore,
      pulseScore: evaluation.pulseScore,
      surveyScore: evaluation.surveyScore,
      recognitionScore: evaluation.recognitionScore,
      participationRate: evaluation.participationRate,
      flightRiskPercentage: evaluation.flightRiskPercentage,
      sentimentTrend: evaluation.sentimentTrend,
      themesJson: evaluation.themes,
    });
  }

  public async getLatest(
    organizationId: string,
    departmentId?: string
  ): Promise<EmployeeSentimentSnapshot> {
    const existing = await this.repository.getLatestSnapshot(organizationId, departmentId);
    if (existing) {
      return existing;
    }
    return this.generateSnapshot(organizationId, departmentId);
  }

  public async getTrends(
    organizationId: string
  ): Promise<EmployeeSentimentSnapshot[]> {
    return this.repository.getHistoricalSnapshots(organizationId);
  }
}

export const employeeSentimentService = new EmployeeSentimentService();
