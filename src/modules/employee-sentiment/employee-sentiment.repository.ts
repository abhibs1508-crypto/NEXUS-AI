import { EmployeeSentimentSnapshot, Prisma } from '@prisma/client';
import { prisma } from '../../config/database';

export class EmployeeSentimentRepository {
  public async createSnapshot(
    organizationId: string,
    data: {
      departmentId?: string | null;
      snapshotDate: Date;
      overallSentimentScore: number;
      pulseScore: number;
      surveyScore: number;
      recognitionScore: number;
      participationRate: number;
      flightRiskPercentage: number;
      sentimentTrend: string;
      themesJson?: unknown;
    }
  ): Promise<EmployeeSentimentSnapshot> {
    return prisma.employeeSentimentSnapshot.create({
      data: {
        organizationId,
        departmentId: data.departmentId,
        snapshotDate: data.snapshotDate,
        overallSentimentScore: data.overallSentimentScore,
        pulseScore: data.pulseScore,
        surveyScore: data.surveyScore,
        recognitionScore: data.recognitionScore,
        participationRate: data.participationRate,
        flightRiskPercentage: data.flightRiskPercentage,
        sentimentTrend: data.sentimentTrend,
        themesJson: data.themesJson ? (data.themesJson as unknown as Prisma.InputJsonValue) : Prisma.JsonNull,
      },
    });
  }

  public async getLatestSnapshot(
    organizationId: string,
    departmentId?: string
  ): Promise<EmployeeSentimentSnapshot | null> {
    return prisma.employeeSentimentSnapshot.findFirst({
      where: {
        organizationId,
        ...(departmentId ? { departmentId } : {}),
      },
      orderBy: { snapshotDate: 'desc' },
    });
  }

  public async getHistoricalSnapshots(
    organizationId: string,
    limit: number = 12
  ): Promise<EmployeeSentimentSnapshot[]> {
    return prisma.employeeSentimentSnapshot.findMany({
      where: { organizationId },
      orderBy: { snapshotDate: 'desc' },
      take: limit,
    });
  }

  public async getAggregatedMetrics(organizationId: string): Promise<{
    pulseScores: number[];
    surveyScores: number[];
    recognitionCountGiven: number;
    recognitionCountReceived: number;
    totalEmployees: number;
  }> {
    const [pulseResponses, surveyAnswers, awards, totalEmployees] = await Promise.all([
      prisma.pulseSurveyResponse.findMany({
        where: { campaign: { organizationId } },
        select: { score: true },
        take: 100,
      }),
      prisma.surveyResponseAnswer.findMany({
        where: { response: { survey: { organizationId } }, numericValue: { not: null } },
        select: { numericValue: true },
        take: 100,
      }),
      prisma.recognitionAward.count({ where: { organizationId } }),
      prisma.employee.count({ where: { organizationId, status: 'ACTIVE' } }),
    ]);

    return {
      pulseScores: pulseResponses.map((p) => p.score),
      surveyScores: surveyAnswers.map((s) => s.numericValue!).filter((v) => v !== null),
      recognitionCountGiven: awards,
      recognitionCountReceived: awards,
      totalEmployees: totalEmployees || 1,
    };
  }
}

export const employeeSentimentRepository = new EmployeeSentimentRepository();
