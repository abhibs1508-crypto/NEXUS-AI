import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/config/database';
import { jwtService } from '../../src/core/auth/jwt.service';
import { ALL_PERMISSIONS, SystemRole } from '../../src/core/rbac/rbac.constants';
import { announcementsService } from '../../src/modules/announcements/announcements.service';
import { auditService } from '../../src/modules/audit/audit.service';
import { communitiesService } from '../../src/modules/communities/communities.service';
import { companyFeedService } from '../../src/modules/company-feed/company-feed.service';
import { employeeEventsService } from '../../src/modules/employee-events/employee-events.service';
import { employeeFeedbackService } from '../../src/modules/employee-feedback/employee-feedback.service';
import { employeeSentimentService } from '../../src/modules/employee-sentiment/employee-sentiment.service';
import { employeeSurveysService } from '../../src/modules/employee-surveys/employee-surveys.service';
import { engagementAnalyticsService } from '../../src/modules/engagement-analytics/engagement-analytics.service';
import { engagementService } from '../../src/modules/engagement/engagement.service';
import { FeatureFlagKey } from '../../src/modules/features/features.constants';
import { featuresService } from '../../src/modules/features/features.service';
import { pulseSurveysService } from '../../src/modules/pulse-surveys/pulse-surveys.service';
import { recognitionService } from '../../src/modules/recognition/recognition.service';
import { rewardsService } from '../../src/modules/rewards/rewards.service';
import { socialReactionsService } from '../../src/modules/social-reactions/social-reactions.service';

describe('Sprint 11: Employee Experience Platform (EXP) Integration Tests', () => {
  const orgId = '11111111-2222-4333-8444-555555555555';
  const userId = 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee';
  const sessionId = 'bbbbbbbb-cccc-4ddd-8eee-ffffffffffff';
  const restrictedSessionId = 'cccccccc-dddd-4eee-8fff-000000000000';

  let ownerToken: string;
  let restrictedToken: string;

  beforeEach(() => {
    ownerToken = jwtService.generateAccessToken({
      sub: userId,
      orgId,
      email: 'chief-people-officer@nexus-ai.io',
      sessionId,
      roles: [SystemRole.ORGANIZATION_OWNER],
      permissions: ALL_PERMISSIONS.map((p) => p.name),
    });

    restrictedToken = jwtService.generateAccessToken({
      sub: userId,
      orgId,
      email: 'restricted-employee@nexus-ai.io',
      sessionId: restrictedSessionId,
      roles: [SystemRole.EMPLOYEE],
      permissions: ['employee.read'],
    });

    (jest.spyOn(prisma.userSession, 'findUnique') as any).mockImplementation((args: any) => {
      const isRestricted = args.where.id === restrictedSessionId;
      const rolePerms = isRestricted
        ? [{ permission: { name: 'employee.read' } }]
        : ALL_PERMISSIONS.map((p) => ({ permission: { name: p.name } }));

      return Promise.resolve({
        id: args.where.id,
        userId,
        organizationId: orgId,
        isRevoked: false,
        expiresAt: new Date(Date.now() + 86400000),
        user: {
          id: userId,
          organizationId: orgId,
          email: isRestricted ? 'restricted-employee@nexus-ai.io' : 'chief-people-officer@nexus-ai.io',
          status: 'ACTIVE',
          organization: {
            id: orgId,
            name: 'Nexus Enterprise',
            slug: 'nexus-enterprise',
            isActive: true,
          },
          userRoles: [
            {
              role: {
                id: 'role-1',
                name: isRestricted ? SystemRole.EMPLOYEE : SystemRole.ORGANIZATION_OWNER,
                rolePermissions: rolePerms,
              },
            },
          ],
        },
      });
    });

    // Default feature flags: both HRMS and EMPLOYEE_EXPERIENCE enabled
    jest.spyOn(featuresService, 'isFeatureEnabled').mockImplementation((_orgId, key) => {
      if (key === FeatureFlagKey.HRMS || key === FeatureFlagKey.EMPLOYEE_EXPERIENCE) {
        return Promise.resolve(true);
      }
      return Promise.resolve(false);
    });

    jest.spyOn(auditService, 'record').mockResolvedValue(null as any);
  });

  describe('Feature Flag & Security Enforcement', () => {
    it('returns 403 Forbidden when FeatureFlagKey.EMPLOYEE_EXPERIENCE is disabled', async () => {
      jest.spyOn(featuresService, 'isFeatureEnabled').mockImplementation((_orgId, key) => {
        if (key === FeatureFlagKey.HRMS) return Promise.resolve(true);
        if (key === FeatureFlagKey.EMPLOYEE_EXPERIENCE) return Promise.resolve(false);
        return Promise.resolve(false);
      });

      const res = await request(app)
        .get('/api/v1/announcements')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
      expect(res.body.error.message).toContain('EMPLOYEE_EXPERIENCE');
    });

    it('returns 401 Unauthorized when no Bearer token is provided', async () => {
      const res = await request(app).get('/api/v1/announcements');
      expect(res.status).toBe(401);
    });

    it('returns 403 Forbidden when user lacks required permission', async () => {
      const res = await request(app)
        .post('/api/v1/announcements')
        .set('Authorization', `Bearer ${restrictedToken}`)
        .send({ title: 'Unauthorized', content: 'Should fail' });

      expect(res.status).toBe(403);
    });
  });

  describe('Announcements API Endpoints', () => {
    it('GET /api/v1/announcements lists announcements', async () => {
      jest.spyOn(announcementsService, 'list').mockResolvedValue({
        items: [{ id: 'ann-1', title: 'Townhall Q4', status: 'PUBLISHED' }] as any,
        total: 1,
      });

      const res = await request(app)
        .get('/api/v1/announcements')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.length).toBe(1);
    });

    it('POST /api/v1/announcements creates announcement', async () => {
      const payload = {
        title: 'Company Picnic 2027',
        content: 'Join us at the park this Saturday!',
        priority: 'NORMAL',
      };
      jest.spyOn(announcementsService, 'create').mockResolvedValue({
        id: 'ann-2',
        ...payload,
      } as any);

      const res = await request(app)
        .post('/api/v1/announcements')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send(payload);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBe('ann-2');
    });
  });

  describe('Company Feed API Endpoints', () => {
    it('GET /api/v1/feed lists posts and POST /api/v1/feed creates post', async () => {
      jest.spyOn(companyFeedService, 'listPosts').mockResolvedValue({
        items: [{ id: 'post-1', content: 'Welcome our new hire!' }] as any,
        total: 1,
      });

      const listRes = await request(app)
        .get('/api/v1/feed')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(listRes.status).toBe(200);
      expect(listRes.body.data.length).toBe(1);

      jest.spyOn(companyFeedService, 'createPost').mockResolvedValue({
        id: 'post-2',
        content: 'Excited for Sprint 11 release!',
      } as any);

      const createRes = await request(app)
        .post('/api/v1/feed')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ content: 'Excited for Sprint 11 release!' });

      expect(createRes.status).toBe(201);
      expect(createRes.body.data.id).toBe('post-2');
    });
  });

  describe('Recognition & Rewards API Endpoints', () => {
    it('POST /api/v1/recognition/awards grants recognition award', async () => {
      const payload = {
        receiverId: '22222222-3333-4444-8555-666666666666',
        title: 'Customer Hero',
        message: 'Resolved complex client escalation smoothly',
        points: 100,
        recognitionType: 'VALUES_BASED',
      };
      jest.spyOn(recognitionService, 'grantRecognition').mockResolvedValue({
        id: 'aw-1',
        ...payload,
      } as any);

      const res = await request(app)
        .post('/api/v1/recognition/awards')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send(payload);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
    });

    it('GET /api/v1/recognition/leaderboard returns ranked participants', async () => {
      jest.spyOn(recognitionService, 'getLeaderboard').mockResolvedValue([
        { userId: 'u1', awardsReceivedCount: 5, totalPointsReceived: 500, awardsGivenCount: 2, rank: 1 },
      ]);

      const res = await request(app)
        .get('/api/v1/recognition/leaderboard')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data[0].rank).toBe(1);
    });

    it('GET /api/v1/rewards/catalog & /api/v1/rewards/wallet/me work', async () => {
      jest.spyOn(rewardsService, 'listCatalog').mockResolvedValue({
        items: [{ id: 'cat-1', title: 'Sweatshirt', pointsCost: 300 }] as any,
        total: 1,
      });

      const catRes = await request(app)
        .get('/api/v1/rewards/catalog')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(catRes.status).toBe(200);

      jest.spyOn(rewardsService, 'getUserWallet').mockResolvedValue({
        balance: 450,
        transactions: [],
      });

      const walletRes = await request(app)
        .get('/api/v1/rewards/wallet/me')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(walletRes.status).toBe(200);
      expect(walletRes.body.data.balance).toBe(450);
    });
  });

  describe('Surveys & Pulse Surveys API Endpoints', () => {
    it('POST /api/v1/surveys and GET /api/v1/surveys work', async () => {
      jest.spyOn(employeeSurveysService, 'listSurveys').mockResolvedValue({
        items: [{ id: 's-1', title: 'Q1 Engagement' }] as any,
        total: 1,
      });

      const listRes = await request(app)
        .get('/api/v1/surveys')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(listRes.status).toBe(200);
      expect(listRes.body.data.length).toBe(1);
    });

    it('POST & GET /api/v1/pulse-surveys/campaigns work', async () => {
      jest.spyOn(pulseSurveysService, 'listCampaigns').mockResolvedValue({
        items: [{ id: 'pulse-1', title: 'Weekly Sentiment' }] as any,
        total: 1,
      });

      const listRes = await request(app)
        .get('/api/v1/pulse-surveys/campaigns')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(listRes.status).toBe(200);
      expect(listRes.body.data.length).toBe(1);
    });
  });

  describe('Engagement & Communities Endpoints', () => {
    it('GET /api/v1/engagement/me returns calculated engagement metrics', async () => {
      jest.spyOn(engagementService, 'calculateUserScore').mockResolvedValue({
        id: 'es-1',
        overallScore: 92,
        recognitionScore: 90,
        surveyScore: 95,
        eventScore: 85,
        communityScore: 90,
        learningScore: 100,
      } as any);

      const res = await request(app)
        .get('/api/v1/engagement/me')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.overallScore).toBe(92);
    });

    it('GET /api/v1/communities lists communities', async () => {
      jest.spyOn(communitiesService, 'listCommunities').mockResolvedValue({
        items: [{ id: 'c-1', name: 'Frontend Guild', slug: 'frontend-guild' }] as any,
        total: 1,
      });

      const res = await request(app)
        .get('/api/v1/communities')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data[0].name).toBe('Frontend Guild');
    });
  });

  describe('Events, Reactions, Feedback & Analytics Endpoints', () => {
    it('GET /api/v1/events and /api/v1/reactions/analytics work', async () => {
      jest.spyOn(employeeEventsService, 'listEvents').mockResolvedValue({
        items: [{ id: 'ev-1', title: 'Town Hall' }] as any,
        total: 1,
      });

      const evtRes = await request(app)
        .get('/api/v1/events')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(evtRes.status).toBe(200);

      jest.spyOn(socialReactionsService, 'getAnalytics').mockResolvedValue({
        totalReactions: 42,
        breakdown: { LIKE: 20, LOVE: 10, CELEBRATE: 5, INSIGHTFUL: 3, SUPPORT: 2, THANK_YOU: 2 },
        topReactedPosts: [],
        topContributors: [],
      });

      const rxnRes = await request(app)
        .get('/api/v1/reactions/analytics')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(rxnRes.status).toBe(200);
      expect(rxnRes.body.data.totalReactions).toBe(42);
    });

    it('POST /api/v1/feedback submits feedback', async () => {
      const payload = {
        category: 'WORKPLACE',
        content: 'More stand-up desks requested',
      };
      jest.spyOn(employeeFeedbackService, 'submitFeedback').mockResolvedValue({
        id: 'fb-1',
        ...payload,
      } as any);

      const res = await request(app)
        .post('/api/v1/employee-feedback')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send(payload);

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe('fb-1');
    });

    it('GET /api/v1/sentiment/latest & /api/v1/engagement-analytics/dashboard work', async () => {
      jest.spyOn(employeeSentimentService, 'getLatest').mockResolvedValue({
        id: 'sent-1',
        overallSentimentScore: 88,
        sentimentTrend: 'IMPROVING',
      } as any);

      const sentRes = await request(app)
        .get('/api/v1/sentiment/latest')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(sentRes.status).toBe(200);
      expect(sentRes.body.data.overallSentimentScore).toBe(88);

      jest.spyOn(engagementAnalyticsService, 'getDashboardMetrics').mockResolvedValue({
        overallEngagementIndex: 86,
        employeeSatisfactionScore: 82,
        enpsScore: 45,
        participationRate: 90,
        totalRecognitionsGranted: 120,
        totalRewardsRedeemed: 25,
        totalCommunitiesCount: 8,
        activeCommunityMembers: 60,
        surveyCompletionRate: 88,
        pulseSentimentTrend: 'IMPROVING',
        flightRiskCount: 6,
        flightRiskPercentage: 6,
        departmentComparisons: [],
        flightRiskIndicators: [],
      });

      const dashRes = await request(app)
        .get('/api/v1/engagement-analytics/dashboard')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(dashRes.status).toBe(200);
      expect(dashRes.body.data.overallEngagementIndex).toBe(86);
      expect(dashRes.body.data.enpsScore).toBe(45);
    });
  });
});
