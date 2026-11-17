import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/config/database';
import { jwtService } from '../../src/core/auth/jwt.service';
import { ALL_PERMISSIONS, SystemRole } from '../../src/core/rbac/rbac.constants';
import { FeatureFlagKey } from '../../src/modules/features/features.constants';
import { featuresService } from '../../src/modules/features/features.service';
import {
  AiPromotionReadiness,
  AiLeadershipReadiness,
  MobilityType,
} from '../../src/modules/ai/promotion-intelligence/promotion-intelligence.types';
import { OllamaService } from '../../src/modules/ai/embeddings/ollama.service';

jest.setTimeout(30000);

describe('Sprint 12 Phase 5: Promotion Readiness Intelligence Integration Tests', () => {
  const orgId = '77777777-7777-4777-8777-777777777777';
  const userId = '88888888-8888-4888-8888-888888888888';
  const sessionId = '99999999-9999-4999-8999-999999999999';
  const restrictedSessionId = '11111111-2222-4333-8444-555555555555';

  const employeeId = 'emp-1111-1111-1111-111111111111';
  const targetDesignationId = 'desig-2222-2222-2222-222222222222';
  const targetDepartmentId = 'dept-3333-3333-3333-333333333333';
  const assessmentId = 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee';

  let ownerToken: string;
  let restrictedToken: string;

  const mockEmployee = {
    id: employeeId,
    employeeCode: 'NEX-501',
    organizationId: orgId,
    status: 'ACTIVE',
    designation: { id: 'desig-current', title: 'Senior Contributor', level: 4 },
    department: { id: 'dept-eng', name: 'Software Engineering' },
    user: { firstName: 'Alice', lastName: 'Taylor', email: 'alice.taylor@nexus-ai.io' },
    goals: [
      { id: 'g-1', title: 'Deploy Scalable Services', status: 'COMPLETED' },
      { id: 'g-2', title: 'Achieve 99.9% Uptime', status: 'COMPLETED' },
    ],
    skills: [
      { id: 'sk-1', name: 'Cloud Native', proficiency: 'EXPERT' },
      { id: 'sk-2', name: 'Microservices', proficiency: 'ADVANCED' },
    ],
    employeeCertifications: [{ id: 'c-1', name: 'GCP Professional Architect' }],
    courseEnrollments: [{ id: 'e-1', status: 'COMPLETED', course: { title: 'Enterprise Architecture' } }],
    leadershipProfile: { id: 'lp-1', readinessTier: 'HIGH' },
    leadershipProgramParticipants: [{ id: 'lpp-1', program: { title: 'Future Tech Directors' } }],
  };

  const mockTargetDesignation = {
    id: targetDesignationId,
    organizationId: orgId,
    title: 'Staff Architect',
    level: 5,
  };

  const mockTargetDepartment = {
    id: targetDepartmentId,
    organizationId: orgId,
    name: 'Strategic Architecture',
  };

  beforeEach(() => {
    jest.clearAllMocks();

    ownerToken = jwtService.generateAccessToken({
      sub: userId,
      orgId,
      email: 'owner@nexus-ai.io',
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
          email: isRestricted ? 'restricted-employee@nexus-ai.io' : 'owner@nexus-ai.io',
          status: 'ACTIVE',
          organization: {
            id: orgId,
            name: 'Nexus Corp',
            slug: 'nexus-corp',
            isActive: true,
          },
          userRoles: [
            {
              role: {
                id: 'role-owner',
                name: isRestricted ? SystemRole.EMPLOYEE : SystemRole.ORGANIZATION_OWNER,
                rolePermissions: rolePerms,
              },
            },
          ],
        },
      });
    });

    // Default feature flags: both HRMS and AI_WORKFORCE_INTELLIGENCE enabled
    jest.spyOn(featuresService, 'isFeatureEnabled').mockImplementation((_orgId, key) => {
      if (key === FeatureFlagKey.HRMS || key === FeatureFlagKey.AI_WORKFORCE_INTELLIGENCE) {
        return Promise.resolve(true);
      }
      return Promise.resolve(false);
    });

    // Fast LLM mocks to prevent any test timeouts
    jest.spyOn(OllamaService.prototype, 'generateEmbedding').mockResolvedValue(new Array(768).fill(0.01));
    jest.spyOn(OllamaService.prototype, 'chatCompletion').mockResolvedValue({
      message: {
        role: 'assistant',
        content: 'Alice Taylor demonstrates sustained high-performance achievements and verified leadership potential.',
      },
    });

    // Default Prisma responses
    (jest.spyOn(prisma.employee, 'findFirst') as any).mockResolvedValue(mockEmployee);
    (jest.spyOn(prisma.employee, 'findMany') as any).mockResolvedValue([mockEmployee]);
    (jest.spyOn(prisma.designation, 'findFirst') as any).mockResolvedValue(mockTargetDesignation);
    (jest.spyOn(prisma.department, 'findFirst') as any).mockResolvedValue(mockTargetDepartment);
    (jest.spyOn(prisma.aiPromptExecution, 'create') as any).mockResolvedValue({ id: 'prompt-exec-1' });
  });

  // =========================================================================
  // 1. POST /api/v1/ai/promotion-intelligence/assess
  // =========================================================================
  describe('1. POST /api/v1/ai/promotion-intelligence/assess', () => {
    it('should reject request when AI feature flag is disabled (403)', async () => {
      jest.spyOn(featuresService, 'isFeatureEnabled').mockImplementation((_orgId, key) => {
        if (key === FeatureFlagKey.HRMS) return Promise.resolve(true);
        if (key === FeatureFlagKey.AI_WORKFORCE_INTELLIGENCE) return Promise.resolve(false);
        return Promise.resolve(false);
      });

      const res = await request(app)
        .post('/api/v1/ai/promotion-intelligence/assess')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ employeeId });

      expect(res.status).toBe(403);
    });

    it('should reject request when user lacks ai.promotion.assess permission (403)', async () => {
      const res = await request(app)
        .post('/api/v1/ai/promotion-intelligence/assess')
        .set('Authorization', `Bearer ${restrictedToken}`)
        .send({ employeeId });

      expect(res.status).toBe(403);
    });

    it('should return 422 when employeeId is missing', async () => {
      const res = await request(app)
        .post('/api/v1/ai/promotion-intelligence/assess')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({});

      expect(res.status).toBe(422);
      expect(res.body.success).toBe(false);
    });

    it('should return 404 when employee is not found', async () => {
      (jest.spyOn(prisma.employee, 'findFirst') as any).mockResolvedValueOnce(null);

      const res = await request(app)
        .post('/api/v1/ai/promotion-intelligence/assess')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ employeeId: 'unknown-emp' });

      expect(res.status).toBe(404);
    });

    it('should evaluate promotion readiness with grounded 6-dimension scores (200)', async () => {
      (jest.spyOn(prisma.aiPromotionAssessment, 'create') as any).mockResolvedValueOnce({
        id: assessmentId,
        assessedAt: new Date(),
      });

      const res = await request(app)
        .post('/api/v1/ai/promotion-intelligence/assess')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          employeeId,
          targetDesignationId,
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.employeeId).toBe(employeeId);
      expect(res.body.data.fullName).toBe('Alice Taylor');
      expect(res.body.data.overallScore).toBeGreaterThanOrEqual(70);
      expect([AiPromotionReadiness.PROMOTION_READY, AiPromotionReadiness.NEAR_READY]).toContain(res.body.data.readiness);
      expect(res.body.data.scores).toHaveLength(6);
      expect(res.body.data.sources.length).toBeGreaterThan(0);
    });
  });

  // =========================================================================
  // 2. GET /api/v1/ai/promotion-intelligence/employee/:id
  // =========================================================================
  describe('2. GET /api/v1/ai/promotion-intelligence/employee/:id', () => {
    it('should retrieve latest employee promotion assessment (200)', async () => {
      (jest.spyOn(prisma.aiPromotionAssessment, 'findFirst') as any).mockResolvedValueOnce({
        id: assessmentId,
        employeeId,
        overallScore: 92.5,
        readiness: AiPromotionReadiness.PROMOTION_READY,
        supportingEvidence: 'High impact verified by multi-module scoring.',
        positiveFactors: ['Consistent delivery'],
        gapAreas: ['Cross-functional depth'],
        recommendedActions: ['Pair with lead architect'],
        confidenceScore: 0.95,
        assessedAt: new Date(),
        scores: [
          { category: 'PERFORMANCE', score: 94, weight: 0.4, weightedScore: 37.6, rationale: 'OKRs met' },
        ],
        employee: mockEmployee,
        targetDesignation: mockTargetDesignation,
      });

      const res = await request(app)
        .get(`/api/v1/ai/promotion-intelligence/employee/${employeeId}`)
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.assessmentId).toBe(assessmentId);
      expect(res.body.data.overallScore).toBe(92.5);
    });

    it('should return 404 when no assessment exists for employee', async () => {
      (jest.spyOn(prisma.aiPromotionAssessment, 'findFirst') as any).mockResolvedValueOnce(null);

      const res = await request(app)
        .get(`/api/v1/ai/promotion-intelligence/employee/${employeeId}`)
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(404);
    });
  });

  // =========================================================================
  // 3. POST /api/v1/ai/promotion-intelligence/career-path
  // =========================================================================
  describe('3. POST /api/v1/ai/promotion-intelligence/career-path', () => {
    it('should generate personalized career roadmap and progression milestones (200)', async () => {
      (jest.spyOn(prisma.aiCareerPathRecommendation, 'create') as any).mockResolvedValueOnce({
        id: 'career-rec-1111',
      });

      const res = await request(app)
        .post('/api/v1/ai/promotion-intelligence/career-path')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          employeeId,
          targetPosition: 'Chief Architect',
          timelineMonths: 24,
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.recommendationId).toBe('career-rec-1111');
      expect(res.body.data.targetPosition).toBe('Chief Architect');
      expect(res.body.data.timelineMonths).toBe(24);
      expect(res.body.data.skillRequirements.length).toBeGreaterThan(0);
      expect(res.body.data.sources.length).toBeGreaterThan(0);
    });
  });

  // =========================================================================
  // 4. POST /api/v1/ai/promotion-intelligence/internal-mobility
  // =========================================================================
  describe('4. POST /api/v1/ai/promotion-intelligence/internal-mobility', () => {
    it('should evaluate internal mobility and cross-department fit (200)', async () => {
      (jest.spyOn(prisma.aiInternalMobilityRecommendation, 'create') as any).mockResolvedValueOnce({
        id: 'mobility-rec-2222',
      });

      const res = await request(app)
        .post('/api/v1/ai/promotion-intelligence/internal-mobility')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          employeeId,
          mobilityType: MobilityType.ROLE_CHANGE,
          targetDepartmentId,
          targetDesignationId,
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.recommendationId).toBe('mobility-rec-2222');
      expect(res.body.data.skillMatchPercentage).toBeGreaterThan(0);
      expect(res.body.data.confidenceScore).toBe(0.92);
    });
  });

  // =========================================================================
  // 5. POST /api/v1/ai/promotion-intelligence/succession
  // =========================================================================
  describe('5. POST /api/v1/ai/promotion-intelligence/succession', () => {
    it('should evaluate succession pipeline and rank successor bench (200)', async () => {
      (jest.spyOn(prisma.aiSuccessionCandidate, 'create') as any).mockResolvedValue({
        id: 'succ-cand-3333',
      });

      const res = await request(app)
        .post('/api/v1/ai/promotion-intelligence/succession')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          targetDesignationId,
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.targetDesignationId).toBe(targetDesignationId);
      expect(res.body.data.candidatesCount).toBeGreaterThanOrEqual(1);
      expect(res.body.data.benchStrength).toBeDefined();
    });

    it('should return 404 when target designation does not exist', async () => {
      (jest.spyOn(prisma.designation, 'findFirst') as any).mockResolvedValueOnce(null);

      const res = await request(app)
        .post('/api/v1/ai/promotion-intelligence/succession')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          targetDesignationId: 'non-existent-desig',
        });

      expect(res.status).toBe(404);
    });
  });

  // =========================================================================
  // 6. POST /api/v1/ai/promotion-intelligence/leadership-readiness
  // =========================================================================
  describe('6. POST /api/v1/ai/promotion-intelligence/leadership-readiness', () => {
    it('should evaluate leadership readiness and competency breakdown (200)', async () => {
      (jest.spyOn(prisma.aiLeadershipReadinessAssessment, 'create') as any).mockResolvedValueOnce({
        id: 'lead-assess-4444',
      });

      const res = await request(app)
        .post('/api/v1/ai/promotion-intelligence/leadership-readiness')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          employeeId,
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.assessmentId).toBe('lead-assess-4444');
      expect([AiLeadershipReadiness.READY, AiLeadershipReadiness.NEAR_READY]).toContain(res.body.data.readiness);
      expect(res.body.data.breakdown.programParticipationScore).toBe(95);
    });
  });

  // =========================================================================
  // 7. GET /api/v1/ai/promotion-intelligence/history
  // =========================================================================
  describe('7. GET /api/v1/ai/promotion-intelligence/history', () => {
    it('should retrieve historical promotion evaluations (200)', async () => {
      (jest.spyOn(prisma.aiPromotionAssessment, 'findMany') as any).mockResolvedValueOnce([
        {
          id: assessmentId,
          employeeId,
          overallScore: 91,
          readiness: AiPromotionReadiness.PROMOTION_READY,
          scores: [],
          employee: mockEmployee,
        },
      ]);

      const res = await request(app)
        .get(`/api/v1/ai/promotion-intelligence/history?employeeId=${employeeId}&limit=10`)
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(1);
    });
  });

  // =========================================================================
  // 8. POST /api/v1/ai/promotion-intelligence/feedback
  // =========================================================================
  describe('8. POST /api/v1/ai/promotion-intelligence/feedback', () => {
    it('should submit assessment review feedback (201)', async () => {
      (jest.spyOn(prisma.aiPromotionAssessment, 'findFirst') as any).mockResolvedValueOnce({
        id: assessmentId,
        organizationId: orgId,
      });

      const res = await request(app)
        .post('/api/v1/ai/promotion-intelligence/feedback')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          assessmentId,
          rating: 5,
          comments: 'Accurate model analysis and grounded evidence.',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.assessmentId).toBe(assessmentId);
      expect(res.body.data.rating).toBe(5);
    });

    it('should return 422 if rating is outside 1-5 range', async () => {
      const res = await request(app)
        .post('/api/v1/ai/promotion-intelligence/feedback')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          assessmentId,
          rating: 10,
        });

      expect(res.status).toBe(422);
    });

    it('should return 404 if assessment does not exist', async () => {
      (jest.spyOn(prisma.aiPromotionAssessment, 'findFirst') as any).mockResolvedValueOnce(null);

      const res = await request(app)
        .post('/api/v1/ai/promotion-intelligence/feedback')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          assessmentId,
          rating: 4,
        });

      expect(res.status).toBe(404);
    });
  });
});
