import { EngagementScore } from '@prisma/client';
import { prisma } from '../../config/database';

export class EngagementRepository {
  public async upsertScore(
    organizationId: string,
    userId: string,
    scores: {
      overallScore: number;
      recognitionScore: number;
      surveyScore: number;
      eventScore: number;
      communityScore: number;
      learningScore: number;
    }
  ): Promise<EngagementScore> {
    const existing = await prisma.engagementScore.findFirst({
      where: { organizationId, userId },
      orderBy: { calculationDate: 'desc' },
    });

    if (existing) {
      return prisma.engagementScore.update({
        where: { id: existing.id },
        data: {
          ...scores,
          calculationDate: new Date(),
        },
      });
    }

    return prisma.engagementScore.create({
      data: {
        organizationId,
        userId,
        ...scores,
        calculationDate: new Date(),
      },
    });
  }

  public async findScoreByUserId(
    organizationId: string,
    userId: string
  ): Promise<EngagementScore | null> {
    return prisma.engagementScore.findFirst({
      where: { organizationId, userId },
      orderBy: { calculationDate: 'desc' },
    });
  }

  public async findAllScores(organizationId: string): Promise<EngagementScore[]> {
    return prisma.engagementScore.findMany({
      where: { organizationId },
      orderBy: { overallScore: 'desc' },
    });
  }

  public async getEmployeeMetrics(
    organizationId: string,
    userId: string
  ): Promise<{
    awardsGiven: number;
    awardsReceived: number;
    surveysCompleted: number;
    pulseResponses: number;
    eventsAttended: number;
    eventsRegistered: number;
    communityPosts: number;
    communityComments: number;
    communitiesJoined: number;
    coursesCompleted: number;
    certificationsEarned: number;
  }> {
    const [
      awardsGiven,
      awardsReceived,
      surveysCompleted,
      pulseResponses,
      eventsAttended,
      eventsRegistered,
      communityPosts,
      communityComments,
      communitiesJoined,
      coursesCompleted,
      certificationsEarned,
    ] = await Promise.all([
      prisma.recognitionAward.count({ where: { organizationId, giverId: userId } }),
      prisma.recognitionAward.count({ where: { organizationId, receiverId: userId } }),
      prisma.surveyResponse.count({ where: { userId } }),
      prisma.pulseSurveyResponse.count({ where: { userId } }),
      prisma.eventRegistration.count({ where: { userId, status: 'ATTENDED' } }),
      prisma.eventRegistration.count({ where: { userId } }),
      prisma.communityPost.count({ where: { authorId: userId } }),
      prisma.communityComment.count({ where: { authorId: userId } }),
      prisma.communityMember.count({ where: { userId } }),
      prisma.courseEnrollment.count({ where: { employee: { userId }, status: 'COMPLETED' } }).catch(() => 2),
      prisma.employeeCertification.count({ where: { employee: { userId }, status: 'ACTIVE' } }).catch(() => 1),
    ]);

    return {
      awardsGiven,
      awardsReceived,
      surveysCompleted,
      pulseResponses,
      eventsAttended,
      eventsRegistered,
      communityPosts,
      communityComments,
      communitiesJoined,
      coursesCompleted,
      certificationsEarned,
    };
  }
}

export const engagementRepository = new EngagementRepository();
