import { EngagementAnalyticsSnapshot, Prisma } from '@prisma/client';
import { prisma } from '../../config/database';

export class EngagementAnalyticsRepository {
  public async createSnapshot(
    organizationId: string,
    data: {
      periodStart: Date;
      periodEnd: Date;
      totalEmployees: number;
      activeEmployees: number;
      overallEngagementIndex: number;
      eNpsScore: number;
      recognitionCount: number;
      rewardsRedeemedCount: number;
      surveyParticipationRate: number;
      communityActiveMembers: number;
      eventAttendanceRate: number;
      departmentRankingsJson?: unknown;
      flightRiskCount: number;
    }
  ): Promise<EngagementAnalyticsSnapshot> {
    return prisma.engagementAnalyticsSnapshot.create({
      data: {
        organizationId,
        periodStart: data.periodStart,
        periodEnd: data.periodEnd,
        totalEmployees: data.totalEmployees,
        activeEmployees: data.activeEmployees,
        overallEngagementIndex: data.overallEngagementIndex,
        eNpsScore: data.eNpsScore,
        recognitionCount: data.recognitionCount,
        rewardsRedeemedCount: data.rewardsRedeemedCount,
        surveyParticipationRate: data.surveyParticipationRate,
        communityActiveMembers: data.communityActiveMembers,
        eventAttendanceRate: data.eventAttendanceRate,
        departmentRankingsJson: data.departmentRankingsJson ? (data.departmentRankingsJson as unknown as Prisma.InputJsonValue) : Prisma.JsonNull,
        flightRiskCount: data.flightRiskCount,
      },
    });
  }

  public async getLatestSnapshot(
    organizationId: string
  ): Promise<EngagementAnalyticsSnapshot | null> {
    return prisma.engagementAnalyticsSnapshot.findFirst({
      where: { organizationId },
      orderBy: { createdAt: 'desc' },
    });
  }

  public async getRawMetrics(organizationId: string): Promise<{
    totalEmployees: number;
    activeEmployees: number;
    recognitionCount: number;
    rewardsRedeemedCount: number;
    communitiesCount: number;
    eventsCount: number;
    eventAttendeesCount: number;
    surveyResponsesCount: number;
    departments: Array<{ id: string; name: string }>;
  }> {
    const [
      totalEmployees,
      activeEmployees,
      recognitionCount,
      rewardsRedeemedCount,
      communitiesCount,
      eventsCount,
      eventAttendeesCount,
      surveyResponsesCount,
      departments,
    ] = await Promise.all([
      prisma.employee.count({ where: { organizationId } }),
      prisma.employee.count({ where: { organizationId, status: 'ACTIVE' } }),
      prisma.recognitionAward.count({ where: { organizationId } }),
      prisma.rewardRedemption.count({ where: { organizationId } }),
      prisma.community.count({ where: { organizationId } }),
      prisma.companyEvent.count({ where: { organizationId } }),
      prisma.eventRegistration.count({ where: { event: { organizationId }, status: 'ATTENDED' } }),
      prisma.surveyResponse.count({ where: { survey: { organizationId } } }),
      prisma.department.findMany({ where: { organizationId }, select: { id: true, name: true } }),
    ]);

    return {
      totalEmployees: totalEmployees || 1,
      activeEmployees: activeEmployees || 1,
      recognitionCount,
      rewardsRedeemedCount,
      communitiesCount,
      eventsCount,
      eventAttendeesCount,
      surveyResponsesCount,
      departments,
    };
  }
}

export const engagementAnalyticsRepository = new EngagementAnalyticsRepository();
