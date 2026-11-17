import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/config/database';
import { jwtService } from '../../src/core/auth/jwt.service';
import { ALL_PERMISSIONS, SystemRole } from '../../src/core/rbac/rbac.constants';
import { FeatureFlagKey } from '../../src/modules/features/features.constants';
import { featuresService } from '../../src/modules/features/features.service';
import {
  AiExecutiveIntent,
  AiStrategicDomain,
  AiOrganizationHealthLevel,
  AiWorkforceRiskTier,
} from '../../src/modules/ai/copilots/executive-copilot/executive-copilot.types';
import { OllamaService } from '../../src/modules/ai/embeddings/ollama.service';
import { RetrievalService } from '../../src/modules/ai/retrieval/retrieval.service';

jest.setTimeout(30000);

describe('Sprint 12 Phase 7: Executive Workforce Copilot Integration Tests', () => {
  const orgId = '77777777-7777-4777-8777-777777777777';
  const userId = '88888888-8888-4888-8888-888888888888';
  const sessionId = '99999999-9999-4999-8999-999999999999';
  const restrictedSessionId = '11111111-2222-4333-8444-555555555555';

  const departmentId = 'dept-3333-3333-3333-333333333333';
  const queryId = 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee';

  let ownerToken: string;
  let restrictedToken: string;

  const mockDepartment = {
    id: departmentId,
    name: 'Strategic Engineering',
    organizationId: orgId,
    employees: [
      {
        id: 'emp-101',
        employeeCode: 'NEX-101',
        status: 'ACTIVE',
        performanceRating: 4.6,
        user: { firstName: 'Alice', lastName: 'Wong', email: 'alice.wong@nexus-ai.io' },
        designation: { id: 'desig-1', title: 'Principal Architect', level: 5 },
        goals: [{ id: 'g-1', title: 'AI Scaling' }],
        leaveRequests: [],
        aiAttritionAssessments: [{ id: 'at-1', riskScore: 25 }],
        aiPromotionAssessments: [{ id: 'pa-1', readiness: 'PROMOTION_READY', overallScore: 92 }],
      },
      {
        id: 'emp-102',
        employeeCode: 'NEX-102',
        status: 'ACTIVE',
        performanceRating: 4.1,
        user: { firstName: 'Bob', lastName: 'Smith', email: 'bob.smith@nexus-ai.io' },
        designation: { id: 'desig-2', title: 'Senior Software Engineer', level: 4 },
        goals: [],
        leaveRequests: [],
        aiAttritionAssessments: [{ id: 'at-2', riskScore: 30 }],
        aiPromotionAssessments: [],
      },
    ],
  };

  const mockPromotion = {
    id: 'pa-1',
    employeeId: 'emp-101',
    readiness: 'PROMOTION_READY',
    overallScore: 92,
    employee: {
      employeeCode: 'NEX-101',
      user: { firstName: 'Alice', lastName: 'Wong' },
      designation: { title: 'Principal Architect' },
    },
  };

  const mockSuccession = {
    id: 'sc-1',
    employeeId: 'emp-101',
    replacementReadiness: 'IMMEDIATE',
    readinessScore: 94,
    employee: {
      employeeCode: 'NEX-101',
      user: { firstName: 'Alice', lastName: 'Wong' },
      designation: { title: 'Principal Architect' },
    },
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

    // Session resolution mock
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
            name: 'Nexus Enterprise',
            slug: 'nexus-enterprise',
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

    // Default feature flags: HRMS & AI_WORKFORCE_INTELLIGENCE enabled
    jest.spyOn(featuresService, 'isFeatureEnabled').mockImplementation((_orgId, key) => {
      if (key === FeatureFlagKey.HRMS || key === FeatureFlagKey.AI_WORKFORCE_INTELLIGENCE) {
        return Promise.resolve(true);
      }
      return Promise.resolve(false);
    });

    // Fast LLM and RAG mocks
    jest.spyOn(OllamaService.prototype, 'generateEmbedding').mockResolvedValue(new Array(768).fill(0.01));
    jest.spyOn(OllamaService.prototype, 'chatCompletion').mockResolvedValue({
      message: {
        role: 'assistant',
        content: 'Executive Copilot Analysis: Enterprise organizational health is optimal at 88.5%. Strategic initiatives should prioritize senior leadership succession in Strategic Engineering.',
      },
    } as any);
    jest.spyOn(RetrievalService.prototype, 'retrieveRelevantChunks').mockResolvedValue([
      {
        chunkId: 'chunk-exec-001',
        sourceId: 'src-exec-001',
        sourceType: 'POLICY',
        title: 'FY2027 Executive Strategy',
        chunkIndex: 0,
        score: 0.94,
        snippet: 'Executive strategic priority: accelerate leadership coverage across engineering and product.',
      },
    ]);

    // Prisma DB mocks
    (jest.spyOn(prisma.organization, 'findUnique') as any).mockResolvedValue({
      id: orgId,
      name: 'Nexus Enterprise',
      slug: 'nexus-enterprise',
    });
    (jest.spyOn(prisma.employee, 'count') as any).mockResolvedValue(150);
    (jest.spyOn(prisma.department, 'count') as any).mockResolvedValue(4);
    (jest.spyOn(prisma.jobRequisition, 'count') as any).mockResolvedValue(12);
    (jest.spyOn(prisma.course, 'count') as any).mockResolvedValue(35);
    (jest.spyOn(prisma.department, 'findMany') as any).mockResolvedValue([mockDepartment]);

    (jest.spyOn(prisma.aiOrganizationHealthSnapshot, 'create') as any).mockResolvedValue({
      id: 'snap-1',
      organizationId: orgId,
      healthScore: 88,
      healthLevel: AiOrganizationHealthLevel.OPTIMAL,
      engagementIndex: 86.5,
      sentimentIndex: 82.0,
      learningIndex: 85.0,
      leadershipIndex: 88.0,
      departmentScores: [{ departmentName: 'Strategic Engineering', score: 88.5 }],
      criticalObservations: ['Strong engagement and leadership stability.'],
      improvementPriorities: ['Broaden AI engineering cross-training.'],
      createdAt: new Date(),
    });
    (jest.spyOn(prisma.aiOrganizationHealthSnapshot, 'findFirst') as any).mockResolvedValue({
      id: 'snap-1',
      organizationId: orgId,
      healthScore: 88,
      healthLevel: AiOrganizationHealthLevel.OPTIMAL,
      engagementIndex: 86.5,
      sentimentIndex: 82.0,
      learningIndex: 85.0,
      leadershipIndex: 88.0,
      departmentScores: [{ departmentName: 'Strategic Engineering', score: 88.5 }],
      criticalObservations: ['Strong engagement and leadership stability.'],
      improvementPriorities: ['Broaden AI engineering cross-training.'],
      createdAt: new Date(),
    });

    (jest.spyOn(prisma.aiWorkforceRiskAssessment, 'create') as any).mockResolvedValue({
      id: 'risk-1',
      organizationId: orgId,
      riskScore: 21,
      riskTier: AiWorkforceRiskTier.LOW_RISK,
      attritionExposureScore: 18.0,
      successionDeficitScore: 24.0,
      burnoutSignalScore: 22.0,
      skillVulnerabilityScore: 20.0,
      highRiskDepartments: [],
      mitigationRoadmap: ['Maintain current quarterly pulse checks.'],
      createdAt: new Date(),
    });
    (jest.spyOn(prisma.aiWorkforceRiskAssessment, 'findFirst') as any).mockResolvedValue({
      id: 'risk-1',
      organizationId: orgId,
      riskScore: 21,
      riskTier: AiWorkforceRiskTier.LOW_RISK,
      attritionExposureScore: 18.0,
      successionDeficitScore: 24.0,
      burnoutSignalScore: 22.0,
      skillVulnerabilityScore: 20.0,
      highRiskDepartments: [],
      mitigationRoadmap: ['Maintain current quarterly pulse checks.'],
      createdAt: new Date(),
    });

    (jest.spyOn(prisma.aiTalentGapAnalysis, 'create') as any).mockResolvedValue({
      id: 'gap-1',
      organizationId: orgId,
      gapScore: 50,
      missingSkills: ['Distributed Vector Search (Qdrant)', 'Local LLM Inference Optimization'],
      futureSkills: ['Agentic Workflow Orchestration'],
      hiringRecommendations: ['Recruit 2 Senior AI Infrastructure Engineers.'],
      learningRecommendations: ['Launch corporate academy track.'],
      createdAt: new Date(),
    });

    (jest.spyOn(prisma.aiStrategicRecommendation, 'create') as any).mockResolvedValue({
      id: 'strat-1',
      organizationId: orgId,
      domain: AiStrategicDomain.LEADERSHIP_SUCCESSION,
      title: 'Executive Leadership Continuity',
      rationale: 'Ensure single point of failure coverage.',
      strategicInitiatives: ['Enroll promotion ready candidates in mentorship.'],
      estimatedRoi: 'Guarantees 100% emergency replacement readiness.',
      implementationHorizon: 'MEDIUM_TERM',
      resourceRequirements: ['Executive Committee Sponsors'],
      confidenceScore: 0.94,
      createdAt: new Date(),
    });
    (jest.spyOn(prisma.aiStrategicRecommendation, 'findMany') as any).mockResolvedValue([
      {
        id: 'strat-1',
        organizationId: orgId,
        domain: AiStrategicDomain.LEADERSHIP_SUCCESSION,
        title: 'Executive Leadership Continuity',
        rationale: 'Ensure single point of failure coverage.',
        strategicInitiatives: ['Enroll promotion ready candidates in mentorship.'],
        estimatedRoi: 'Guarantees 100% emergency replacement readiness.',
        implementationHorizon: 'MEDIUM_TERM',
        resourceRequirements: ['Executive Committee Sponsors'],
        confidenceScore: 0.94,
        createdAt: new Date(),
      },
    ]);

    (jest.spyOn(prisma.aiExecutiveQuery, 'create') as any).mockResolvedValue({
      id: queryId,
      organizationId: orgId,
      userId,
      query: 'What is our Q4 organization health status?',
      intent: AiExecutiveIntent.ORGANIZATION_HEALTH,
      executiveSummary: 'Health index is optimal at 88.5.',
      confidenceScore: 0.94,
      citations: [],
      createdAt: new Date(),
    });
    (jest.spyOn(prisma.aiExecutiveQuery, 'findMany') as any).mockResolvedValue([
      {
        id: queryId,
        organizationId: orgId,
        userId,
        query: 'What is our Q4 organization health status?',
        intent: AiExecutiveIntent.ORGANIZATION_HEALTH,
        executiveSummary: 'Health index is optimal at 88.5.',
        confidenceScore: 0.94,
        citations: [],
        createdAt: new Date(),
      },
    ]);
    (jest.spyOn(prisma.aiExecutiveQuery, 'findFirst') as any).mockResolvedValue({
      id: queryId,
      organizationId: orgId,
      userId,
      query: 'What is our Q4 organization health status?',
      executiveSummary: 'Health index is optimal at 88.5.',
    });

    (jest.spyOn(prisma.aiPromotionAssessment, 'findMany') as any).mockResolvedValue([mockPromotion]);
    (jest.spyOn(prisma.aiAttritionAssessment, 'findMany') as any).mockResolvedValue([{ id: 'att-1', riskScore: 28 }]);
    (jest.spyOn(prisma.aiSuccessionCandidate, 'findMany') as any).mockResolvedValue([mockSuccession]);
    (jest.spyOn(prisma.aiPromptExecution, 'create') as any).mockResolvedValue({ id: 'pe-1' });
  });

  // =========================================================================
  // 1. POST /api/v1/ai/executive-copilot/chat
  // =========================================================================
  describe('1. POST /api/v1/ai/executive-copilot/chat', () => {
    it('should reject request when AI feature flag is disabled (403)', async () => {
      jest.spyOn(featuresService, 'isFeatureEnabled').mockImplementation((_orgId, key) => {
        if (key === FeatureFlagKey.HRMS) return Promise.resolve(true);
        if (key === FeatureFlagKey.AI_WORKFORCE_INTELLIGENCE) return Promise.resolve(false);
        return Promise.resolve(false);
      });

      const res = await request(app)
        .post('/api/v1/ai/executive-copilot/chat')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ query: 'Show me workforce risk' });

      expect(res.status).toBe(403);
    });

    it('should reject request when user lacks ai.executive.read permission (403)', async () => {
      const res = await request(app)
        .post('/api/v1/ai/executive-copilot/chat')
        .set('Authorization', `Bearer ${restrictedToken}`)
        .send({ query: 'Show me workforce risk' });

      expect(res.status).toBe(403);
    });

    it('should reject empty query (422)', async () => {
      const res = await request(app)
        .post('/api/v1/ai/executive-copilot/chat')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ query: '' });

      expect(res.status).toBe(422);
    });

    it('should successfully execute executive chat query (200)', async () => {
      const res = await request(app)
        .post('/api/v1/ai/executive-copilot/chat')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          query: 'What is our overall organization health and leadership succession status?',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.executiveSummary).toBeDefined();
      expect(res.body.data.intent).toBeDefined();
      expect(res.body.data.confidenceScore).toBeGreaterThan(0);
      expect(Array.isArray(res.body.data.sources)).toBe(true);
    });
  });

  // =========================================================================
  // 2. GET /api/v1/ai/executive-copilot/dashboard
  // =========================================================================
  describe('2. GET /api/v1/ai/executive-copilot/dashboard', () => {
    it('should return executive command center dashboard metrics (200)', async () => {
      const res = await request(app)
        .get('/api/v1/ai/executive-copilot/dashboard')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.organizationHealthScore).toBeDefined();
      expect(res.body.data.attritionRiskIndex).toBeDefined();
      expect(res.body.data.successionCoveragePercentage).toBeDefined();
      expect(Array.isArray(res.body.data.departmentHealthRankings)).toBe(true);
    });
  });

  // =========================================================================
  // 3. POST /api/v1/ai/executive-copilot/organization-health
  // =========================================================================
  describe('3. POST /api/v1/ai/executive-copilot/organization-health', () => {
    it('should evaluate and return organization health snapshot (200)', async () => {
      const res = await request(app)
        .post('/api/v1/ai/executive-copilot/organization-health')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ includeObservations: true });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.healthScore).toBeDefined();
      expect(res.body.data.healthLevel).toBe(AiOrganizationHealthLevel.OPTIMAL);
      expect(res.body.data.indices).toBeDefined();
      expect(Array.isArray(res.body.data.criticalObservations)).toBe(true);
    });
  });

  // =========================================================================
  // 4. POST /api/v1/ai/executive-copilot/workforce-risk
  // =========================================================================
  describe('4. POST /api/v1/ai/executive-copilot/workforce-risk', () => {
    it('should evaluate and return workforce risk assessment (200)', async () => {
      const res = await request(app)
        .post('/api/v1/ai/executive-copilot/workforce-risk')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ minRiskScore: 0 });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.riskScore).toBeDefined();
      expect(res.body.data.riskTier).toBe(AiWorkforceRiskTier.LOW_RISK);
      expect(res.body.data.breakdown).toBeDefined();
      expect(Array.isArray(res.body.data.mitigationRoadmap)).toBe(true);
    });
  });

  // =========================================================================
  // 5. POST /api/v1/ai/executive-copilot/talent-gap
  // =========================================================================
  describe('5. POST /api/v1/ai/executive-copilot/talent-gap', () => {
    it('should analyze and return talent gap analysis (200)', async () => {
      const res = await request(app)
        .post('/api/v1/ai/executive-copilot/talent-gap')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ targetRole: 'Engineering', horizonMonths: 12 });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.gapScore).toBeDefined();
      expect(Array.isArray(res.body.data.missingSkills)).toBe(true);
      expect(Array.isArray(res.body.data.hiringRecommendations)).toBe(true);
    });
  });

  // =========================================================================
  // 6. POST /api/v1/ai/executive-copilot/strategy
  // =========================================================================
  describe('6. POST /api/v1/ai/executive-copilot/strategy', () => {
    it('should require ai.executive.strategy permission (403 when missing)', async () => {
      const res = await request(app)
        .post('/api/v1/ai/executive-copilot/strategy')
        .set('Authorization', `Bearer ${restrictedToken}`)
        .send({ domain: AiStrategicDomain.LEADERSHIP_SUCCESSION });

      expect(res.status).toBe(403);
    });

    it('should formulate strategic recommendation (200)', async () => {
      const res = await request(app)
        .post('/api/v1/ai/executive-copilot/strategy')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          domain: AiStrategicDomain.LEADERSHIP_SUCCESSION,
          horizon: 'MEDIUM_TERM',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.domain).toBe(AiStrategicDomain.LEADERSHIP_SUCCESSION);
      expect(res.body.data.title).toBeDefined();
      expect(Array.isArray(res.body.data.strategicInitiatives)).toBe(true);
      expect(res.body.data.estimatedRoi).toBeDefined();
    });
  });

  // =========================================================================
  // 7. GET & POST /api/v1/ai/executive-copilot/succession
  // =========================================================================
  describe('7. Succession Intelligence Endpoints', () => {
    it('should evaluate and return succession intelligence via GET (200)', async () => {
      const res = await request(app)
        .get('/api/v1/ai/executive-copilot/succession')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.leadershipCoveragePercentage).toBeDefined();
      expect(res.body.data.benchStrengthRating).toBeDefined();
      expect(Array.isArray(res.body.data.successionPipeline)).toBe(true);
    });

    it('should evaluate and return succession intelligence via POST (200)', async () => {
      const res = await request(app)
        .post('/api/v1/ai/executive-copilot/succession')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ criticalOnly: false });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.leadershipCoveragePercentage).toBeDefined();
    });
  });

  // =========================================================================
  // 8. GET & POST /api/v1/ai/executive-copilot/promotion-pipeline
  // =========================================================================
  describe('8. Promotion Pipeline Endpoints', () => {
    it('should evaluate and return promotion pipeline intelligence via GET (200)', async () => {
      const res = await request(app)
        .get('/api/v1/ai/executive-copilot/promotion-pipeline')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.promotionReadyCount).toBeDefined();
      expect(Array.isArray(res.body.data.topCandidates)).toBe(true);
    });

    it('should evaluate and return promotion pipeline intelligence via POST (200)', async () => {
      const res = await request(app)
        .post('/api/v1/ai/executive-copilot/promotion-pipeline')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({});

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.promotionReadyCount).toBeDefined();
    });
  });

  // =========================================================================
  // 9. GET /api/v1/ai/executive-copilot/history & POST feedback
  // =========================================================================
  describe('9. Query History & Feedback', () => {
    it('should list executive query history (200)', async () => {
      const res = await request(app)
        .get('/api/v1/ai/executive-copilot/history?limit=10')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBe(1);
    });

    it('should successfully submit feedback on executive query (200)', async () => {
      const res = await request(app)
        .post(`/api/v1/ai/executive-copilot/queries/${queryId}/feedback`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          rating: 5,
          comments: 'Very clear strategic perspective.',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.rating).toBe(5);
    });

    it('should return 404 when submitting feedback for non-existent query', async () => {
      (jest.spyOn(prisma.aiExecutiveQuery, 'findFirst') as any).mockResolvedValueOnce(null);

      const res = await request(app)
        .post('/api/v1/ai/executive-copilot/queries/aaaaaaaa-0000-0000-0000-000000000000/feedback')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ rating: 1 });

      expect(res.status).toBe(404);
    });
  });
});
