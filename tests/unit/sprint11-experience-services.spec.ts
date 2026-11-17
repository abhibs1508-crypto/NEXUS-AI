import { announcementsRepository } from '../../src/modules/announcements/announcements.repository';
import { announcementsService } from '../../src/modules/announcements/announcements.service';
import { auditService } from '../../src/modules/audit/audit.service';
import { communitiesRepository } from '../../src/modules/communities/communities.repository';
import { communitiesService } from '../../src/modules/communities/communities.service';
import { companyFeedRepository } from '../../src/modules/company-feed/company-feed.repository';
import { companyFeedService } from '../../src/modules/company-feed/company-feed.service';
import { employeeEventsRepository } from '../../src/modules/employee-events/employee-events.repository';
import { employeeEventsService } from '../../src/modules/employee-events/employee-events.service';
import { employeeFeedbackRepository } from '../../src/modules/employee-feedback/employee-feedback.repository';
import { employeeFeedbackService } from '../../src/modules/employee-feedback/employee-feedback.service';
import { employeeSentimentRepository } from '../../src/modules/employee-sentiment/employee-sentiment.repository';
import { employeeSentimentService } from '../../src/modules/employee-sentiment/employee-sentiment.service';
import { employeeSurveysRepository } from '../../src/modules/employee-surveys/employee-surveys.repository';
import { employeeSurveysService } from '../../src/modules/employee-surveys/employee-surveys.service';
import { engagementAnalyticsRepository } from '../../src/modules/engagement-analytics/engagement-analytics.repository';
import { engagementAnalyticsService } from '../../src/modules/engagement-analytics/engagement-analytics.service';
import { engagementRepository } from '../../src/modules/engagement/engagement.repository';
import { engagementService } from '../../src/modules/engagement/engagement.service';
import { pulseSurveysRepository } from '../../src/modules/pulse-surveys/pulse-surveys.repository';
import { pulseSurveysService } from '../../src/modules/pulse-surveys/pulse-surveys.service';
import { recognitionRepository } from '../../src/modules/recognition/recognition.repository';
import { recognitionService } from '../../src/modules/recognition/recognition.service';
import { rewardsRepository } from '../../src/modules/rewards/rewards.repository';
import { rewardsService } from '../../src/modules/rewards/rewards.service';
import { socialReactionsRepository } from '../../src/modules/social-reactions/social-reactions.repository';
import { socialReactionsService } from '../../src/modules/social-reactions/social-reactions.service';

describe('Sprint 11 — Employee Experience Services Unit Tests', () => {
  const orgId = '11111111-1111-4111-8111-111111111111';
  const userId = '22222222-2222-4222-8222-222222222222';

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(auditService, 'record').mockResolvedValue(null as any);
  });

  describe('AnnouncementsService', () => {
    it('creates announcement and writes audit log', async () => {
      const mockAnn = { id: 'ann-1', title: 'Roadmap 2027', status: 'PUBLISHED' };
      jest.spyOn(announcementsRepository, 'create').mockResolvedValue(mockAnn as any);

      const result = await announcementsService.create(orgId, userId, {
        title: 'Roadmap 2027',
        content: 'Exciting updates ahead',
      });

      expect(result.id).toBe('ann-1');
      expect(auditService.record).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'ANNOUNCEMENT_CREATED' })
      );
    });

    it('acknowledges announcement', async () => {
      jest.spyOn(announcementsRepository, 'findById').mockResolvedValue({ id: 'ann-1' } as any);
      jest.spyOn(announcementsRepository, 'recordAcknowledgement').mockResolvedValue();

      const ack = await announcementsService.acknowledge(orgId, 'ann-1', userId);
      expect(ack.acknowledged).toBe(true);
    });
  });

  describe('CompanyFeedService', () => {
    it('creates post, records audit, and adds comments', async () => {
      const mockPost = { id: 'p1', content: 'Happy Friday!', feedType: 'PUBLIC' };
      jest.spyOn(companyFeedRepository, 'createPost').mockResolvedValue(mockPost as any);
      jest.spyOn(companyFeedRepository, 'findPostById').mockResolvedValue(mockPost as any);
      jest.spyOn(companyFeedRepository, 'addComment').mockResolvedValue({ id: 'c1', content: 'Cheers!' } as any);

      const post = await companyFeedService.createPost(orgId, userId, { content: 'Happy Friday!' });
      expect(post.id).toBe('p1');
      expect(auditService.record).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'POST_CREATED' })
      );

      const comment = await companyFeedService.addComment(orgId, 'p1', userId, { content: 'Cheers!' });
      expect(comment.id).toBe('c1');
    });
  });

  describe('RecognitionService', () => {
    it('validates and grants recognition, and returns performance review impact', async () => {
      const mockAward = { id: 'aw-1', title: 'Top Dev', receiverId: 'user-3', points: 100 };
      jest.spyOn(recognitionRepository, 'createAward').mockResolvedValue(mockAward as any);
      jest.spyOn(recognitionRepository, 'findAwards').mockResolvedValue({
        items: [
          { title: 'Top Dev', message: 'Delivered Sprint 11', points: 100, category: { name: 'Excellence' } },
        ],
        total: 1,
      } as any);

      const award = await recognitionService.grantRecognition(orgId, userId, {
        receiverId: 'user-3',
        title: 'Top Dev',
        message: 'Delivered Sprint 11 on time',
        points: 100,
      });

      expect(award.id).toBe('aw-1');
      expect(auditService.record).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'RECOGNITION_GRANTED' })
      );

      // Performance review integration check
      const impact = await recognitionService.getPerformanceReviewImpact(orgId, 'user-3');
      expect(impact.receiverId).toBe('user-3');
      expect(impact.valuesDemonstrated).toContain('Excellence');
      expect(impact.recommendedScoreAdjustment).toBe(0.1);
    });

    it('rejects self-recognition with BadRequestError', async () => {
      await expect(
        recognitionService.grantRecognition(orgId, userId, {
          receiverId: userId,
          title: 'Myself',
          message: 'I am awesome',
        })
      ).rejects.toThrow();
    });
  });

  describe('RewardsService', () => {
    it('handles reward redemption with balance deduction and audit', async () => {
      const mockItem = {
        id: 'item-1',
        title: 'Gift Voucher',
        isActive: true,
        stockQuantity: 10,
        pointsCost: 200,
      };
      const mockRedemption = { id: 'red-1', pointsSpent: 200, status: 'PENDING' };

      jest.spyOn(rewardsRepository, 'findCatalogItemById').mockResolvedValue(mockItem as any);
      jest.spyOn(rewardsRepository, 'getUserTransactions').mockResolvedValue([{ amount: 500 }] as any);
      jest.spyOn(rewardsRepository, 'createRedemption').mockResolvedValue(mockRedemption as any);

      const redemption = await rewardsService.redeemReward(orgId, userId, { catalogItemId: 'item-1' });
      expect(redemption.id).toBe('red-1');
      expect(auditService.record).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'REWARD_REDEEMED' })
      );
    });

    it('rejects redemption when user has insufficient balance', async () => {
      const mockItem = { id: 'item-1', pointsCost: 1000, isActive: true, stockQuantity: 5 };
      jest.spyOn(rewardsRepository, 'findCatalogItemById').mockResolvedValue(mockItem as any);
      jest.spyOn(rewardsRepository, 'getUserTransactions').mockResolvedValue([{ amount: 100 }] as any);

      await expect(
        rewardsService.redeemReward(orgId, userId, { catalogItemId: 'item-1' })
      ).rejects.toThrow(/Insufficient reward points/);
    });
  });

  describe('EmployeeSurveysService', () => {
    it('creates survey, accepts responses, and generates analytics', async () => {
      const mockSurvey = {
        id: 's-1',
        title: 'Q4 Pulse',
        status: 'ACTIVE',
        isAnonymous: true,
        responseCount: 2,
        questions: [{ id: 'q-1', questionText: 'Rating', questionType: 'RATING_SCALE' }],
        responses: [
          { answers: [{ questionId: 'q-1', numericValue: 4 }] },
          { answers: [{ questionId: 'q-1', numericValue: 5 }] },
        ],
      };

      jest.spyOn(employeeSurveysRepository, 'createSurvey').mockResolvedValue(mockSurvey as any);
      jest.spyOn(employeeSurveysRepository, 'findSurveyById').mockResolvedValue(mockSurvey as any);
      jest.spyOn(employeeSurveysRepository, 'submitResponse').mockResolvedValue({ id: 'resp-1' } as any);

      const survey = await employeeSurveysService.createSurvey(orgId, userId, { title: 'Q4 Pulse' });
      expect(survey.id).toBe('s-1');

      const response = await employeeSurveysService.submitResponse(orgId, 's-1', userId, null, {
        answers: [{ questionId: 'q-1', numericValue: 5 }],
      });
      expect(response.id).toBe('resp-1');

      const analytics = await employeeSurveysService.getSurveyAnalytics(orgId, 's-1');
      expect(analytics.overallSatisfactionScore).toBeGreaterThan(0);
      expect(analytics.questions.length).toBe(1);
    });
  });

  describe('PulseSurveysService', () => {
    it('creates pulse campaign and returns trend analysis', async () => {
      const mockCampaign = {
        id: 'pulse-1',
        title: 'Weekly Sentiment',
        cadence: 'WEEKLY',
        isActive: true,
        responses: [{ score: 4 }, { score: 5 }, { score: 4 }],
      };

      jest.spyOn(pulseSurveysRepository, 'createCampaign').mockResolvedValue(mockCampaign as any);
      jest.spyOn(pulseSurveysRepository, 'findCampaignById').mockResolvedValue(mockCampaign as any);
      jest.spyOn(pulseSurveysRepository, 'submitResponse').mockResolvedValue({ id: 'pr-1' } as any);

      const camp = await pulseSurveysService.createCampaign(orgId, userId, {
        title: 'Weekly Sentiment',
        cadence: 'WEEKLY',
        questionText: 'Rate your week',
      });
      expect(camp.id).toBe('pulse-1');

      const analytics = await pulseSurveysService.getCampaignAnalytics(orgId, 'pulse-1');
      expect(analytics.evaluation.averageScore).toBeGreaterThanOrEqual(4);
      expect(analytics.evaluation.normalizedScore).toBeGreaterThanOrEqual(80);
    });
  });

  describe('EngagementService', () => {
    it('calculates full composite engagement score for user', async () => {
      jest.spyOn(engagementRepository, 'getEmployeeMetrics').mockResolvedValue({
        awardsGiven: 4,
        awardsReceived: 3,
        surveysCompleted: 4,
        pulseResponses: 3,
        eventsAttended: 2,
        eventsRegistered: 2,
        communityPosts: 2,
        communityComments: 4,
        communitiesJoined: 2,
        coursesCompleted: 2,
        certificationsEarned: 1,
      });

      const mockScore = { id: 'es-1', userId, overallScore: 88 };
      jest.spyOn(engagementRepository, 'upsertScore').mockResolvedValue(mockScore as any);

      const score = await engagementService.calculateUserScore(orgId, userId);
      expect(score.overallScore).toBe(88);
    });
  });

  describe('CommunitiesService', () => {
    it('creates community, allows joining, and returns health analytics', async () => {
      const mockComm = {
        id: 'comm-1',
        name: 'Sports Club',
        memberCount: 20,
        postCount: 15,
        posts: [{ commentCount: 3 }],
      };

      jest.spyOn(communitiesRepository, 'createCommunity').mockResolvedValue(mockComm as any);
      jest.spyOn(communitiesRepository, 'findCommunityById').mockResolvedValue(mockComm as any);
      jest.spyOn(communitiesRepository, 'isMember').mockResolvedValue(false);
      jest.spyOn(communitiesRepository, 'joinCommunity').mockResolvedValue({ id: 'mem-1' } as any);

      const comm = await communitiesService.createCommunity(orgId, userId, {
        name: 'Sports Club',
        slug: 'sports-club',
      });
      expect(comm.id).toBe('comm-1');

      const joined = await communitiesService.joinCommunity(orgId, 'comm-1', userId);
      expect(joined.id).toBe('mem-1');

      const health = await communitiesService.getHealthAnalytics(orgId, 'comm-1');
      expect(health.health.healthTier).toBeDefined();
    });
  });

  describe('EmployeeEventsService', () => {
    it('creates event, handles registration and feedback', async () => {
      const mockEvent = { id: 'ev-1', title: 'Tech Talk', capacity: 50, registeredCount: 5 };
      jest.spyOn(employeeEventsRepository, 'createEvent').mockResolvedValue(mockEvent as any);
      jest.spyOn(employeeEventsRepository, 'findEventById').mockResolvedValue(mockEvent as any);
      jest.spyOn(employeeEventsRepository, 'isUserRegistered').mockResolvedValue(false);
      jest.spyOn(employeeEventsRepository, 'registerUser').mockResolvedValue({ id: 'reg-1' } as any);
      jest.spyOn(employeeEventsRepository, 'submitFeedback').mockResolvedValue({ feedbackRating: 5 } as any);

      const event = await employeeEventsService.createEvent(orgId, userId, {
        title: 'Tech Talk',
        startsAt: new Date().toISOString(),
        endsAt: new Date().toISOString(),
      });
      expect(event.id).toBe('ev-1');

      const reg = await employeeEventsService.register(orgId, 'ev-1', userId);
      expect(reg.id).toBe('reg-1');

      const fb = await employeeEventsService.submitFeedback(orgId, 'ev-1', userId, { rating: 5 });
      expect(fb.feedbackRating).toBe(5);
    });
  });

  describe('EmployeeFeedbackService & SentimentService', () => {
    it('submits feedback, actions it, and generates sentiment snapshot', async () => {
      const mockFeedback = { id: 'fb-1', category: 'CULTURE', status: 'SUBMITTED' };
      jest.spyOn(employeeFeedbackRepository, 'createFeedback').mockResolvedValue(mockFeedback as any);
      jest.spyOn(employeeFeedbackRepository, 'findFeedbackById').mockResolvedValue(mockFeedback as any);
      jest.spyOn(employeeFeedbackRepository, 'updateAction').mockResolvedValue({ ...mockFeedback, status: 'ACTIONED' } as any);

      const fb = await employeeFeedbackService.submitFeedback(orgId, userId, {
        category: 'CULTURE',
        content: 'Great collaborative atmosphere in the team!',
      });
      expect(fb.id).toBe('fb-1');

      const actioned = await employeeFeedbackService.actionFeedback(orgId, 'fb-1', {
        status: 'ACTIONED',
        actionNotes: 'Acknowledged at townhall',
      });
      expect(actioned.status).toBe('ACTIONED');

      // Sentiment snapshot
      jest.spyOn(employeeSentimentRepository, 'getAggregatedMetrics').mockResolvedValue({
        pulseScores: [4, 5, 4],
        surveyScores: [4, 4],
        recognitionCountGiven: 10,
        recognitionCountReceived: 10,
        totalEmployees: 50,
      });
      jest.spyOn(employeeSentimentRepository, 'createSnapshot').mockResolvedValue({
        id: 'sent-1',
        overallSentimentScore: 85,
      } as any);

      const snapshot = await employeeSentimentService.generateSnapshot(orgId);
      expect(snapshot.id).toBe('sent-1');
    });
  });

  describe('SocialReactionsService & EngagementAnalyticsService', () => {
    it('aggregates social reactions and produces executive dashboard KPIs', async () => {
      jest.spyOn(socialReactionsRepository, 'getReactionAnalytics').mockResolvedValue({
        totalReactions: 10,
        breakdown: { LIKE: 5, LOVE: 3, CELEBRATE: 2, INSIGHTFUL: 0, SUPPORT: 0, THANK_YOU: 0 },
        reactions: [{ postId: 'p1', userId: 'u1', reactionType: 'LIKE' } as any],
      });

      const reactions = await socialReactionsService.getAnalytics(orgId);
      expect(reactions.totalReactions).toBe(10);
      expect(reactions.topContributors.length).toBeGreaterThan(0);

      jest.spyOn(engagementAnalyticsRepository, 'getRawMetrics').mockResolvedValue({
        totalEmployees: 100,
        activeEmployees: 95,
        recognitionCount: 50,
        rewardsRedeemedCount: 15,
        communitiesCount: 4,
        eventsCount: 5,
        eventAttendeesCount: 80,
        surveyResponsesCount: 75,
        departments: [{ id: 'd1', name: 'Engineering' }],
      });

      const dashboard = await engagementAnalyticsService.getDashboardMetrics(orgId);
      expect(dashboard.overallEngagementIndex).toBeGreaterThan(60);
      expect(dashboard.departmentComparisons.length).toBe(1);
    });
  });
});
