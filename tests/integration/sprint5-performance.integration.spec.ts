import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/config/database';
import { jwtService } from '../../src/core/auth/jwt.service';
import { ALL_PERMISSIONS, SystemRole } from '../../src/core/rbac/rbac.constants';
import { auditService } from '../../src/modules/audit/audit.service';
import { featuresService } from '../../src/modules/features/features.service';
import { goalsService } from '../../src/modules/goals/goals.service';
import { okrsService } from '../../src/modules/okrs/okrs.service';
import { kpisService } from '../../src/modules/kpis/kpis.service';
import { reviewsService } from '../../src/modules/reviews/reviews.service';
import { feedbackService } from '../../src/modules/feedback/feedback.service';
import { talentService } from '../../src/modules/talent/talent.service';
import { performanceService } from '../../src/modules/performance/performance.service';

describe('Sprint 5: Performance Management & Workforce Intelligence Integration Tests (Supertest)', () => {
  const orgId = '22222222-2222-4222-8222-222222222222';
  const userId = '11111111-1111-4111-8111-111111111111';
  const sessionId = '99999999-9999-4999-8999-999999999999';
  const sampleEmpId = '55555555-5555-4555-8555-555555555555';
  const sampleGoalId = '33333333-3333-4333-8333-333333333333';
  const sampleObjId = '44444444-4444-4444-8444-444444444444';
  const sampleKrId = '66666666-6666-4666-8666-666666666666';
  const sampleTplId = '77777777-7777-4777-8777-777777777777';
  const sampleKpiId = '88888888-8888-4888-8888-888888888888';
  const sampleCycleId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
  const sampleRevId = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
  const sampleReqId = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
  const sampleRespId = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd';
  const samplePromoId = 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee';
  const sampleDesigId = 'ffffffff-ffff-4fff-8fff-ffffffffffff';
  const now = new Date();
  let validAccessToken: string;

  beforeEach(() => {
    validAccessToken = jwtService.generateAccessToken({
      sub: userId,
      orgId,
      email: 'performance-lead@nexus-ai.io',
      sessionId,
      roles: [SystemRole.ORGANIZATION_OWNER],
      permissions: ALL_PERMISSIONS.map((p) => p.name),
    });

    jest.spyOn(prisma.userSession, 'findUnique').mockResolvedValue({
      id: sessionId,
      userId,
      organizationId: orgId,
      refreshTokenHash: 'hash',
      tokenFamily: 'fam-pms',
      userAgent: 'Supertest',
      ipAddress: '127.0.0.1',
      isRevoked: false,
      revokedAt: null,
      revokedReason: null,
      replacedBySessionId: null,
      expiresAt: new Date(Date.now() + 86400000),
      createdAt: now,
      updatedAt: now,
      user: {
        id: userId,
        organizationId: orgId,
        email: 'performance-lead@nexus-ai.io',
        status: 'ACTIVE',
        organization: {
          id: orgId,
          name: 'NEXUS AI Enterprise',
          slug: 'nexus-enterprise',
          isActive: true,
        },
        userRoles: [
          {
            role: {
              name: SystemRole.ORGANIZATION_OWNER,
              rolePermissions: ALL_PERMISSIONS.map((p) => ({
                permission: { name: p.name },
              })),
            },
          },
        ],
      },
    } as unknown as Awaited<ReturnType<typeof prisma.userSession.findUnique>>);

    jest.spyOn(auditService, 'record').mockResolvedValue(null);
    jest.spyOn(featuresService, 'isFeatureEnabled').mockResolvedValue(true);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  // ==========================================
  // DUAL FEATURE FLAG ENFORCEMENT
  // ==========================================
  describe('Dual Feature Flag Protection', () => {
    it('should return 403 when feature flag is disabled', async () => {
      jest.spyOn(featuresService, 'isFeatureEnabled').mockResolvedValue(false);

      const res = await request(app)
        .get('/api/v1/goals')
        .set('Authorization', `Bearer ${validAccessToken}`);

      expect(res.status).toBe(403);
      expect(res.body.error.message).toMatch(/not enabled/i);
    });
  });

  // ==========================================
  // MODULE 1: GOALS API (/api/v1/goals)
  // ==========================================
  describe('Goals API (/api/v1/goals)', () => {
    const mockGoal = {
      id: sampleGoalId,
      organizationId: orgId,
      employeeId: sampleEmpId,
      title: 'Complete Cloud Migration',
      goalType: 'INDIVIDUAL',
      targetValue: 100,
      currentValue: 50,
      progressPercentage: 50,
      status: 'ON_TRACK',
      startDate: now,
      dueDate: now,
      createdAt: now,
      updatedAt: now,
    };

    it('POST /api/v1/goals - should create a new goal', async () => {
      jest.spyOn(goalsService, 'createGoal').mockResolvedValueOnce(mockGoal as any);

      const res = await request(app)
        .post('/api/v1/goals')
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({
          employeeId: sampleEmpId,
          title: 'Complete Cloud Migration',
          targetValue: 100,
          currentValue: 50,
          startDate: '2026-01-01',
          dueDate: '2026-12-31',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBe(sampleGoalId);
    });

    it('GET /api/v1/goals - should list goals with pagination', async () => {
      jest.spyOn(goalsService, 'listGoals').mockResolvedValueOnce({
        items: [mockGoal as any],
        pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
      });

      const res = await request(app)
        .get('/api/v1/goals')
        .set('Authorization', `Bearer ${validAccessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.items).toHaveLength(1);
    });

    it('GET /api/v1/goals/:id - should get goal by id', async () => {
      jest.spyOn(goalsService, 'getGoalById').mockResolvedValueOnce(mockGoal as any);

      const res = await request(app)
        .get(`/api/v1/goals/${sampleGoalId}`)
        .set('Authorization', `Bearer ${validAccessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.id).toBe(sampleGoalId);
    });

    it('PATCH /api/v1/goals/:id - should update goal details', async () => {
      jest.spyOn(goalsService, 'updateGoal').mockResolvedValueOnce({
        ...mockGoal,
        title: 'Updated Title',
      } as any);

      const res = await request(app)
        .patch(`/api/v1/goals/${sampleGoalId}`)
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({ title: 'Updated Title' });

      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe('Updated Title');
    });

    it('POST /api/v1/goals/:id/progress - should update goal progress', async () => {
      jest.spyOn(goalsService, 'updateGoalProgress').mockResolvedValueOnce({
        ...mockGoal,
        currentValue: 100,
        progressPercentage: 100,
        status: 'COMPLETED',
      } as any);

      const res = await request(app)
        .post(`/api/v1/goals/${sampleGoalId}/progress`)
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({
          currentValue: 100,
          comment: 'All tasks completed ahead of schedule',
        });

      expect(res.status).toBe(200);
      expect(res.body.data.progressPercentage).toBe(100);
    });
  });

  // ==========================================
  // MODULE 2: OKRS API (/api/v1/okrs)
  // ==========================================
  describe('OKRs API (/api/v1/okrs)', () => {
    const mockObjective = {
      id: sampleObjId,
      organizationId: orgId,
      employeeId: sampleEmpId,
      title: 'Accelerate Platform Performance',
      quarter: 1,
      year: 2026,
      status: 'ACTIVE',
      progressPercentage: 75,
      createdAt: now,
      updatedAt: now,
      keyResults: [],
    };

    const mockKr = {
      id: sampleKrId,
      objectiveId: sampleObjId,
      title: 'Uptime 99.99%',
      targetValue: 100,
      currentValue: 80,
      progressPercentage: 80,
      status: 'ACTIVE',
      createdAt: now,
      updatedAt: now,
    };

    it('POST /api/v1/okrs - should create objective', async () => {
      jest.spyOn(okrsService, 'createObjective').mockResolvedValueOnce(mockObjective as any);

      const res = await request(app)
        .post('/api/v1/okrs')
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({
          employeeId: sampleEmpId,
          title: 'Accelerate Platform Performance',
          quarter: 1,
          year: 2026,
        });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe(sampleObjId);
    });

    it('GET /api/v1/okrs - should list objectives', async () => {
      jest.spyOn(okrsService, 'listObjectives').mockResolvedValueOnce({
        items: [mockObjective as any],
        pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
      });

      const res = await request(app)
        .get('/api/v1/okrs')
        .set('Authorization', `Bearer ${validAccessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.items).toHaveLength(1);
    });

    it('GET /api/v1/okrs/:id - should get objective by id', async () => {
      jest.spyOn(okrsService, 'getObjectiveById').mockResolvedValueOnce(mockObjective as any);

      const res = await request(app)
        .get(`/api/v1/okrs/${sampleObjId}`)
        .set('Authorization', `Bearer ${validAccessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.id).toBe(sampleObjId);
    });

    it('POST /api/v1/okrs/:id/key-results - should add key result', async () => {
      jest.spyOn(okrsService, 'addKeyResult').mockResolvedValueOnce(mockKr as any);

      const res = await request(app)
        .post(`/api/v1/okrs/${sampleObjId}/key-results`)
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({
          title: 'Uptime 99.99%',
          targetValue: 100,
          currentValue: 80,
        });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe(sampleKrId);
    });

    it('PATCH /api/v1/okrs/key-results/:id - should update key result progress', async () => {
      jest.spyOn(okrsService, 'updateKeyResult').mockResolvedValueOnce({
        ...mockKr,
        currentValue: 100,
        progressPercentage: 100,
      } as any);

      const res = await request(app)
        .patch(`/api/v1/okrs/key-results/${sampleKrId}`)
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({ currentValue: 100 });

      expect(res.status).toBe(200);
      expect(res.body.data.progressPercentage).toBe(100);
    });
  });

  // ==========================================
  // MODULE 3: KPIS API (/api/v1/kpis)
  // ==========================================
  describe('KPIs API (/api/v1/kpis)', () => {
    const mockTpl = {
      id: sampleTplId,
      organizationId: orgId,
      name: 'System Availability',
      unit: 'PERCENTAGE',
      weight: 30,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };

    const mockEmpKpi = {
      id: sampleKpiId,
      organizationId: orgId,
      employeeId: sampleEmpId,
      kpiTemplateId: sampleTplId,
      targetValue: 100,
      actualValue: 95,
      achievementPercentage: 95,
      weight: 30,
      createdAt: now,
      updatedAt: now,
    };

    it('POST /api/v1/kpis/templates - should create template', async () => {
      jest.spyOn(kpisService, 'createTemplate').mockResolvedValueOnce(mockTpl as any);

      const res = await request(app)
        .post('/api/v1/kpis/templates')
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({
          name: 'System Availability',
          unit: 'PERCENTAGE',
          weight: 30,
        });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe(sampleTplId);
    });

    it('GET /api/v1/kpis/templates - should list templates', async () => {
      jest.spyOn(kpisService, 'listTemplates').mockResolvedValueOnce([mockTpl as any]);

      const res = await request(app)
        .get('/api/v1/kpis/templates')
        .set('Authorization', `Bearer ${validAccessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
    });

    it('POST /api/v1/kpis/assign - should assign KPI to employee', async () => {
      jest.spyOn(kpisService, 'assignEmployeeKpi').mockResolvedValueOnce(mockEmpKpi as any);

      const res = await request(app)
        .post('/api/v1/kpis/assign')
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({
          employeeId: sampleEmpId,
          kpiTemplateId: sampleTplId,
          targetValue: 100,
          actualValue: 95,
        });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe(sampleKpiId);
    });

    it('GET /api/v1/kpis/employee/:employeeId - should get employee KPIs & summary', async () => {
      jest.spyOn(kpisService, 'getEmployeeKpis').mockResolvedValueOnce({
        employeeId: sampleEmpId,
        overallKpiScore: 95,
        totalKpis: 1,
        kpis: [mockEmpKpi as any],
      });

      const res = await request(app)
        .get(`/api/v1/kpis/employee/${sampleEmpId}`)
        .set('Authorization', `Bearer ${validAccessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.overallKpiScore).toBe(95);
    });

    it('PATCH /api/v1/kpis/employee/:id - should update employee KPI value', async () => {
      jest.spyOn(kpisService, 'updateEmployeeKpi').mockResolvedValueOnce({
        ...mockEmpKpi,
        actualValue: 100,
        achievementPercentage: 100,
      } as any);

      const res = await request(app)
        .patch(`/api/v1/kpis/employee/${sampleKpiId}`)
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({ actualValue: 100 });

      expect(res.status).toBe(200);
      expect(res.body.data.achievementPercentage).toBe(100);
    });
  });

  // ==========================================
  // MODULE 4: REVIEWS API (/api/v1/reviews)
  // ==========================================
  describe('Reviews API (/api/v1/reviews)', () => {
    const mockCycle = {
      id: sampleCycleId,
      organizationId: orgId,
      name: 'Annual Review 2026',
      reviewType: 'ANNUAL',
      startDate: now,
      endDate: now,
      status: 'PENDING',
      createdAt: now,
      updatedAt: now,
    };

    const mockReview = {
      id: sampleRevId,
      organizationId: orgId,
      reviewCycleId: sampleCycleId,
      employeeId: sampleEmpId,
      managerId: userId,
      overallRating: 4.5,
      status: 'IN_PROGRESS',
      createdAt: now,
      updatedAt: now,
    };

    it('POST /api/v1/reviews/cycles - should create review cycle', async () => {
      jest.spyOn(reviewsService, 'createCycle').mockResolvedValueOnce(mockCycle as any);

      const res = await request(app)
        .post('/api/v1/reviews/cycles')
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({
          name: 'Annual Review 2026',
          reviewType: 'ANNUAL',
          startDate: '2026-01-01',
          endDate: '2026-12-31',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe(sampleCycleId);
    });

    it('GET /api/v1/reviews/cycles - should list cycles', async () => {
      jest.spyOn(reviewsService, 'listCycles').mockResolvedValueOnce([mockCycle as any]);

      const res = await request(app)
        .get('/api/v1/reviews/cycles')
        .set('Authorization', `Bearer ${validAccessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
    });

    it('POST /api/v1/reviews/cycles/:id/start - should start cycle and generate reviews', async () => {
      jest.spyOn(reviewsService, 'startCycle').mockResolvedValueOnce({
        ...mockCycle,
        status: 'ACTIVE',
      } as any);

      const res = await request(app)
        .post(`/api/v1/reviews/cycles/${sampleCycleId}/start`)
        .set('Authorization', `Bearer ${validAccessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('ACTIVE');
    });

    it('GET /api/v1/reviews/:id - should get review details', async () => {
      jest.spyOn(reviewsService, 'getPerformanceReview').mockResolvedValueOnce(mockReview as any);

      const res = await request(app)
        .get(`/api/v1/reviews/${sampleRevId}`)
        .set('Authorization', `Bearer ${validAccessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.id).toBe(sampleRevId);
    });

    it('POST /api/v1/reviews/:id/self - should submit self-assessment', async () => {
      jest.spyOn(reviewsService, 'submitSelfAssessment').mockResolvedValueOnce({
        ...mockReview,
        selfAssessment: { achievements: 'High performance' },
      } as any);

      const res = await request(app)
        .post(`/api/v1/reviews/${sampleRevId}/self`)
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({
          achievements: 'High performance',
          challenges: 'Scaling clusters',
          learning: 'Kubernetes operators',
          improvements: 'Documentation',
          futureGoals: 'Architect next system',
        });

      expect(res.status).toBe(200);
      expect(res.body.data.selfAssessment).toBeDefined();
    });

    it('POST /api/v1/reviews/:id/manager - should submit manager review', async () => {
      jest.spyOn(reviewsService, 'submitManagerReview').mockResolvedValueOnce({
        ...mockReview,
        status: 'COMPLETED',
        overallRating: 4.8,
      } as any);

      const res = await request(app)
        .post(`/api/v1/reviews/${sampleRevId}/manager`)
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({
          rating: 4.8,
          strengths: 'Outstanding architecture',
          weaknesses: 'Work life balance',
          recommendations: 'Promote immediately',
          promotionRecommended: true,
        });

      expect(res.status).toBe(200);
      expect(res.body.data.overallRating).toBe(4.8);
      expect(res.body.data.status).toBe('COMPLETED');
    });
  });

  // ==========================================
  // MODULE 5: FEEDBACK API (/api/v1/feedback)
  // ==========================================
  describe('Feedback API (/api/v1/feedback)', () => {
    it('POST /api/v1/feedback/request - should request 360 feedback', async () => {
      jest.spyOn(feedbackService, 'requestFeedback').mockResolvedValueOnce({
        id: sampleReqId,
        status: 'REQUESTED',
        anonymous: true,
      });

      const res = await request(app)
        .post('/api/v1/feedback/request')
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({
          reviewId: sampleRevId,
          employeeId: sampleEmpId,
          reviewerId: userId,
          feedbackType: 'PEER',
          anonymous: true,
        });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe(sampleReqId);
      expect(res.body.data.anonymous).toBe(true);
    });

    it('POST /api/v1/feedback/submit - should submit feedback response', async () => {
      jest.spyOn(feedbackService, 'submitFeedback').mockResolvedValueOnce({
        id: sampleRespId,
        rating: 4.9,
        submittedAt: now,
      });

      const res = await request(app)
        .post('/api/v1/feedback/submit')
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({
          feedbackRequestId: sampleReqId,
          rating: 4.9,
          comments: 'Great leader and mentor',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.rating).toBe(4.9);
    });

    it('GET /api/v1/feedback/employee/:employeeId - should get employee 360 feedback summary', async () => {
      jest.spyOn(feedbackService, 'getEmployeeFeedback').mockResolvedValueOnce({
        employeeId: sampleEmpId,
        averageRating: 4.9,
        totalFeedbacks: 1,
        feedbacks: [
          {
            id: sampleRespId,
            feedbackRequestId: sampleReqId,
            reviewId: sampleRevId,
            employeeId: sampleEmpId,
            reviewerId: null,
            reviewerName: 'Anonymous Reviewer',
            feedbackType: 'PEER',
            anonymous: true,
            rating: 4.9,
            comments: 'Great leader',
            submittedAt: now,
          },
        ],
      });

      const res = await request(app)
        .get(`/api/v1/feedback/employee/${sampleEmpId}`)
        .set('Authorization', `Bearer ${validAccessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.averageRating).toBe(4.9);
      expect(res.body.data.feedbacks[0].reviewerName).toBe('Anonymous Reviewer');
    });
  });

  // ==========================================
  // MODULE 6: TALENT API (/api/v1/talent)
  // ==========================================
  describe('Talent API (/api/v1/talent)', () => {
    it('GET /api/v1/talent/profile/:employeeId - should retrieve talent profile', async () => {
      jest.spyOn(talentService, 'getProfile').mockResolvedValueOnce({
        id: 'tp-01',
        organizationId: orgId,
        employeeId: sampleEmpId,
        performanceScore: 92,
        potentialScore: 88,
        talentCategory: 'FUTURE_LEADER',
        attritionRisk: 'LOW',
        promotionReadiness: 'READY_NOW',
        createdAt: now,
        updatedAt: now,
      });

      const res = await request(app)
        .get(`/api/v1/talent/profile/${sampleEmpId}`)
        .set('Authorization', `Bearer ${validAccessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.talentCategory).toBe('FUTURE_LEADER');
      expect(res.body.data.promotionReadiness).toBe('READY_NOW');
    });

    it('GET /api/v1/talent/9-box - should return 9-box matrix', async () => {
      jest.spyOn(talentService, 'getNineBoxGrid').mockResolvedValueOnce({
        summary: {
          FUTURE_LEADER: 1,
          HIGH_POTENTIAL: 0,
          CORE_PERFORMER: 0,
          TRUSTED_EXPERT: 0,
          EMERGING_TALENT: 0,
          INCONSISTENT_PERFORMER: 0,
          LOW_POTENTIAL: 0,
          LOW_PERFORMER: 0,
          AT_RISK_TALENT: 0,
        },
        grid: [],
      });

      const res = await request(app)
        .get('/api/v1/talent/9-box')
        .set('Authorization', `Bearer ${validAccessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.summary.FUTURE_LEADER).toBe(1);
    });

    it('GET /api/v1/talent/attrition-risk - should return attrition risk report', async () => {
      jest.spyOn(talentService, 'getAttritionRiskList').mockResolvedValueOnce([
        {
          employeeId: sampleEmpId,
          employeeCode: 'EMP-000001',
          employeeName: 'Alice Smith',
          attritionRisk: 'HIGH',
          performanceScore: 50,
          riskFactors: ['High leave utilization', 'Low manager rating'],
        },
      ]);

      const res = await request(app)
        .get('/api/v1/talent/attrition-risk')
        .set('Authorization', `Bearer ${validAccessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].attritionRisk).toBe('HIGH');
    });
  });

  // ==========================================
  // MODULE 7: PERFORMANCE INTELLIGENCE API (/api/v1/performance)
  // ==========================================
  describe('Performance Intelligence API (/api/v1/performance)', () => {
    it('GET /api/v1/performance/summary - should return executive performance summary', async () => {
      jest.spyOn(performanceService, 'getSummary').mockResolvedValueOnce({
        organizationId: orgId,
        averagePerformanceScore: 84.5,
        averageGoalCompletionRate: 88.0,
        totalGoalsCount: 15,
        reviewCompletionRate: 90.0,
        totalReviewsCount: 20,
        talentDistribution: {
          FUTURE_LEADER: 5,
          HIGH_POTENTIAL: 4,
          CORE_PERFORMER: 3,
          TRUSTED_EXPERT: 2,
          EMERGING_TALENT: 2,
          INCONSISTENT_PERFORMER: 1,
          LOW_POTENTIAL: 1,
          LOW_PERFORMER: 1,
          AT_RISK_TALENT: 1,
        },
        topPerformers: [],
      });

      const res = await request(app)
        .get('/api/v1/performance/summary')
        .set('Authorization', `Bearer ${validAccessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.averagePerformanceScore).toBe(84.5);
      expect(res.body.data.totalGoalsCount).toBe(15);
    });

    it('GET /api/v1/performance/promotion-readiness - should return promotion candidates', async () => {
      jest.spyOn(performanceService, 'getPromotionReadinessList').mockResolvedValueOnce([
        {
          employeeId: sampleEmpId,
          employeeCode: 'EMP-000001',
          employeeName: 'Alice Smith',
          currentDesignation: 'Senior Engineer',
          performanceScore: 92,
          promotionReadiness: 'READY_NOW',
          isEligibleForPromotion: true,
        },
      ]);

      const res = await request(app)
        .get('/api/v1/performance/promotion-readiness')
        .set('Authorization', `Bearer ${validAccessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].isEligibleForPromotion).toBe(true);
    });

    it('POST /api/v1/performance/promotions - should create promotion recommendation', async () => {
      jest.spyOn(performanceService, 'createPromotionRecommendation').mockResolvedValueOnce({
        id: samplePromoId,
        organizationId: orgId,
        employeeId: sampleEmpId,
        currentDesignationId: sampleDesigId,
        recommendedDesignationId: sampleDesigId,
        readinessScore: 92,
        status: 'PENDING',
        recommendedBy: userId,
        createdAt: now,
        updatedAt: now,
      });

      const res = await request(app)
        .post('/api/v1/performance/promotions')
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({
          employeeId: sampleEmpId,
          recommendedDesignationId: sampleDesigId,
        });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe(samplePromoId);
    });

    it('PATCH /api/v1/performance/promotions/:id/status - should approve promotion recommendation', async () => {
      jest.spyOn(performanceService, 'updatePromotionStatus').mockResolvedValueOnce({
        id: samplePromoId,
        organizationId: orgId,
        employeeId: sampleEmpId,
        currentDesignationId: sampleDesigId,
        recommendedDesignationId: sampleDesigId,
        readinessScore: 92,
        status: 'APPROVED',
        recommendedBy: userId,
        createdAt: now,
        updatedAt: now,
      });

      const res = await request(app)
        .patch(`/api/v1/performance/promotions/${samplePromoId}/status`)
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({ status: 'APPROVED' });

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('APPROVED');
    });
  });
});
