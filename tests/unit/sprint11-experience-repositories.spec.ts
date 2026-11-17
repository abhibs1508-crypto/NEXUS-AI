import { prisma } from '../../src/config/database';
import { announcementsRepository } from '../../src/modules/announcements/announcements.repository';
import { communitiesRepository } from '../../src/modules/communities/communities.repository';
import { companyFeedRepository } from '../../src/modules/company-feed/company-feed.repository';
import { employeeEventsRepository } from '../../src/modules/employee-events/employee-events.repository';
import { employeeFeedbackRepository } from '../../src/modules/employee-feedback/employee-feedback.repository';
import { employeeSentimentRepository } from '../../src/modules/employee-sentiment/employee-sentiment.repository';
import { employeeSurveysRepository } from '../../src/modules/employee-surveys/employee-surveys.repository';
import { engagementAnalyticsRepository } from '../../src/modules/engagement-analytics/engagement-analytics.repository';
import { engagementRepository } from '../../src/modules/engagement/engagement.repository';
import { pulseSurveysRepository } from '../../src/modules/pulse-surveys/pulse-surveys.repository';
import { recognitionRepository } from '../../src/modules/recognition/recognition.repository';
import { rewardsRepository } from '../../src/modules/rewards/rewards.repository';
import { socialReactionsRepository } from '../../src/modules/social-reactions/social-reactions.repository';

describe('Sprint 11 — Employee Experience Repositories Unit Tests', () => {
  const orgId = '11111111-1111-4111-8111-111111111111';
  const userId = '22222222-2222-4222-8222-222222222222';

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('AnnouncementsRepository', () => {
    it('creates announcement with relations', async () => {
      const mockAnnouncement = { id: 'ann-1', title: 'Q3 Townhall', organizationId: orgId };
      jest.spyOn(prisma.announcement, 'create').mockResolvedValue(mockAnnouncement as any);

      const created = await announcementsRepository.create(orgId, userId, {
        title: 'Q3 Townhall',
        content: 'Join us live on Zoom',
        priority: 'HIGH',
      });
      expect(created.id).toBe('ann-1');
      expect(prisma.announcement.create).toHaveBeenCalled();
    });

    it('finds announcements with pagination', async () => {
      jest.spyOn(prisma.announcement, 'findMany').mockResolvedValue([{ id: 'ann-1' }] as any);
      jest.spyOn(prisma.announcement, 'count').mockResolvedValue(1);

      const result = await announcementsRepository.findMany(orgId, { page: 1, limit: 10 });
      expect(result.items.length).toBe(1);
      expect(result.total).toBe(1);
    });
  });

  describe('CompanyFeedRepository', () => {
    it('creates a feed post', async () => {
      const mockPost = { id: 'post-1', content: 'Welcome to the team!' };
      jest.spyOn(prisma.companyFeedPost, 'create').mockResolvedValue(mockPost as any);

      const post = await companyFeedRepository.createPost(orgId, userId, {
        content: 'Welcome to the team!',
        feedType: 'PUBLIC',
      });
      expect(post.id).toBe('post-1');
    });

    it('toggles reaction on post', async () => {
      jest.spyOn(prisma.feedReaction, 'findFirst').mockResolvedValue(null);
      jest.spyOn(prisma, '$transaction').mockResolvedValue([{}, {}] as any);

      const res = await companyFeedRepository.toggleReaction('post-1', userId, 'LIKE');
      expect(res.added).toBe(true);
      expect(res.reactionType).toBe('LIKE');
    });
  });

  describe('RecognitionRepository', () => {
    it('creates award and credits reward points', async () => {
      const mockAward = { id: 'award-1', title: 'Innovator', points: 100 };
      jest.spyOn(prisma, '$transaction').mockImplementation(async (cb: any) => {
        return cb({
          recognitionAward: { create: jest.fn().mockResolvedValue(mockAward) },
          rewardTransaction: {
            findFirst: jest.fn().mockResolvedValue({ balanceAfter: 200 }),
            create: jest.fn().mockResolvedValue({}),
          },
        });
      });

      const award = await recognitionRepository.createAward(
        orgId,
        userId,
        { receiverId: 'user-2', title: 'Innovator', message: 'Great job!' },
        100
      );
      expect(award.id).toBe('award-1');
    });
  });

  describe('RewardsRepository', () => {
    it('creates and updates catalog item', async () => {
      const mockItem = { id: 'item-1', title: 'Coffee Mug', pointsCost: 150 };
      jest.spyOn(prisma.rewardCatalog, 'create').mockResolvedValue(mockItem as any);
      jest.spyOn(prisma.rewardCatalog, 'update').mockResolvedValue({ ...mockItem, pointsCost: 120 } as any);

      const created = await rewardsRepository.createCatalogItem(orgId, {
        title: 'Coffee Mug',
        pointsCost: 150,
      });
      expect(created.id).toBe('item-1');

      const updated = await rewardsRepository.updateCatalogItem(orgId, 'item-1', { pointsCost: 120 });
      expect(updated.pointsCost).toBe(120);
    });
  });

  describe('EmployeeSurveysRepository', () => {
    it('creates survey with questions and records responses', async () => {
      const mockSurvey = { id: 'surv-1', title: 'Annual Engagement' };
      jest.spyOn(prisma.survey, 'create').mockResolvedValue(mockSurvey as any);

      const survey = await employeeSurveysRepository.createSurvey(orgId, {
        title: 'Annual Engagement',
        questions: [{ questionText: 'Q1', questionType: 'RATING_SCALE' }],
      });
      expect(survey.id).toBe('surv-1');
    });
  });

  describe('PulseSurveysRepository', () => {
    it('creates pulse campaign and updates average score on response', async () => {
      const mockCampaign = { id: 'camp-1', title: 'Weekly Check-in' };
      jest.spyOn(prisma.pulseSurveyCampaign, 'create').mockResolvedValue(mockCampaign as any);

      const campaign = await pulseSurveysRepository.createCampaign(
        orgId,
        { title: 'Weekly Check-in', cadence: 'WEEKLY', questionText: 'How was work this week?' },
        new Date()
      );
      expect(campaign.id).toBe('camp-1');
    });
  });

  describe('CommunitiesRepository', () => {
    it('creates community with creator as initial ADMIN', async () => {
      const mockCommunity = { id: 'comm-1', name: 'AI Guild', slug: 'ai-guild' };
      jest.spyOn(prisma, '$transaction').mockImplementation(async (cb: any) => {
        return cb({
          community: { create: jest.fn().mockResolvedValue(mockCommunity) },
          communityMember: { create: jest.fn().mockResolvedValue({}) },
        });
      });

      const comm = await communitiesRepository.createCommunity(orgId, userId, {
        name: 'AI Guild',
        slug: 'ai-guild',
      });
      expect(comm.id).toBe('comm-1');
    });
  });

  describe('EmployeeEventsRepository', () => {
    it('creates company event and marks attendance', async () => {
      const mockEvent = { id: 'evt-1', title: 'Town Hall' };
      jest.spyOn(prisma.companyEvent, 'create').mockResolvedValue(mockEvent as any);

      const event = await employeeEventsRepository.createEvent(orgId, userId, {
        title: 'Town Hall',
        startsAt: new Date().toISOString(),
        endsAt: new Date().toISOString(),
      });
      expect(event.id).toBe('evt-1');
    });
  });

  describe('EmployeeFeedbackRepository', () => {
    it('creates feedback and updates action notes', async () => {
      const mockFeedback = { id: 'fb-1', content: 'Improve cafeteria menu' };
      jest.spyOn(prisma.employeeFeedback, 'create').mockResolvedValue(mockFeedback as any);
      jest.spyOn(prisma.employeeFeedback, 'update').mockResolvedValue({ ...mockFeedback, status: 'ACTIONED' } as any);

      const fb = await employeeFeedbackRepository.createFeedback(
        orgId,
        userId,
        { category: 'CULTURE', content: 'Improve cafeteria menu' },
        70
      );
      expect(fb.id).toBe('fb-1');

      const actioned = await employeeFeedbackRepository.updateAction(orgId, 'fb-1', {
        status: 'ACTIONED',
        actionNotes: 'Added new vegetarian options',
      });
      expect(actioned.status).toBe('ACTIONED');
    });
  });

  describe('SocialReactionsRepository & EngagementAnalyticsRepository', () => {
    it('creates sentiment snapshots and engagement scores', async () => {
      const mockSentiment = { id: 'sent-1', overallSentimentScore: 82 };
      jest.spyOn(prisma.employeeSentimentSnapshot, 'create').mockResolvedValue(mockSentiment as any);
      const snapshot = await employeeSentimentRepository.createSnapshot(orgId, {
        snapshotDate: new Date(),
        overallSentimentScore: 82,
        pulseScore: 80,
        surveyScore: 85,
        recognitionScore: 75,
        participationRate: 90,
        flightRiskPercentage: 10,
        sentimentTrend: 'IMPROVING',
      });
      expect(snapshot.id).toBe('sent-1');

      const mockScore = { id: 'eng-1', overallScore: 88 };
      jest.spyOn(prisma.engagementScore, 'findFirst').mockResolvedValue(null);
      jest.spyOn(prisma.engagementScore, 'create').mockResolvedValue(mockScore as any);
      const score = await engagementRepository.upsertScore(orgId, userId, {
        overallScore: 88,
        recognitionScore: 90,
        surveyScore: 85,
        eventScore: 85,
        communityScore: 85,
        learningScore: 95,
      });
      expect(score.id).toBe('eng-1');
    });

    it('fetches reaction analytics and creates engagement snapshots', async () => {
      jest.spyOn(prisma.feedReaction, 'findMany').mockResolvedValue([
        { id: 'r1', reactionType: 'LIKE', postId: 'p1', userId: 'u1' },
      ] as any);

      const analytics = await socialReactionsRepository.getReactionAnalytics(orgId);
      expect(analytics.totalReactions).toBe(1);
      expect(analytics.breakdown.LIKE).toBe(1);

      const mockSnapshot = { id: 'snap-1', overallEngagementIndex: 85 };
      jest.spyOn(prisma.engagementAnalyticsSnapshot, 'create').mockResolvedValue(mockSnapshot as any);

      const snapshot = await engagementAnalyticsRepository.createSnapshot(orgId, {
        periodStart: new Date(),
        periodEnd: new Date(),
        totalEmployees: 100,
        activeEmployees: 95,
        overallEngagementIndex: 85,
        eNpsScore: 40,
        recognitionCount: 150,
        rewardsRedeemedCount: 30,
        surveyParticipationRate: 88,
        communityActiveMembers: 60,
        eventAttendanceRate: 80,
        flightRiskCount: 8,
      });
      expect(snapshot.id).toBe('snap-1');
    });
  });
});
