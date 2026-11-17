import { EngagementScore } from '@prisma/client';
import { engagementScoreEngine } from '../employee-experience-engines/engagement-score.engine';
import { engagementRepository, EngagementRepository } from './engagement.repository';

export class EngagementService {
  constructor(private readonly repository: EngagementRepository = engagementRepository) {}

  public async calculateUserScore(
    organizationId: string,
    userId: string,
    departmentId?: string
  ): Promise<EngagementScore> {
    const rawMetrics = await this.repository.getEmployeeMetrics(organizationId, userId);

    const scores = engagementScoreEngine.calculateUserEngagement({
      userId,
      departmentId,
      recognitionAwardsGiven: rawMetrics.awardsGiven,
      recognitionAwardsReceived: rawMetrics.awardsReceived,
      surveysCompleted: rawMetrics.surveysCompleted,
      surveysAssigned: 5,
      pulseResponsesCount: rawMetrics.pulseResponses,
      eventsAttended: rawMetrics.eventsAttended,
      eventsRegistered: rawMetrics.eventsRegistered,
      communityPostsCount: rawMetrics.communityPosts,
      communityCommentsCount: rawMetrics.communityComments,
      communitiesJoinedCount: rawMetrics.communitiesJoined,
      learningCoursesCompleted: rawMetrics.coursesCompleted,
      learningCertificationsEarned: rawMetrics.certificationsEarned,
    });

    return this.repository.upsertScore(organizationId, userId, scores);
  }

  public async getUserScore(
    organizationId: string,
    userId: string
  ): Promise<EngagementScore> {
    const existing = await this.repository.findScoreByUserId(organizationId, userId);
    if (existing) {
      return existing;
    }
    return this.calculateUserScore(organizationId, userId);
  }

  public async getOrganizationOverview(organizationId: string): Promise<any> {
    const allScores = await this.repository.findAllScores(organizationId);
    const scoreValues = allScores.map((s) => s.overallScore);
    const orgIndex = engagementScoreEngine.calculateOrganizationEngagementIndex(scoreValues);

    return {
      organizationEngagementIndex: orgIndex,
      totalScoredEmployees: allScores.length,
      topEngaged: allScores.slice(0, 10),
    };
  }
}

export const engagementService = new EngagementService();
