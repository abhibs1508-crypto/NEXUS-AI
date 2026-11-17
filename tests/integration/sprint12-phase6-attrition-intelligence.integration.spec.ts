import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/config/database';
import { jwtService } from '../../src/core/auth/jwt.service';
import { ALL_PERMISSIONS, SystemRole } from '../../src/core/rbac/rbac.constants';
import { FeatureFlagKey } from '../../src/modules/features/features.constants';
import { featuresService } from '../../src/modules/features/features.service';
import {
  AiFlightRiskLevel,
  AiRetentionInterventionType,
} from '../../src/modules/ai/attrition-intelligence/attrition-intelligence.types';
import { OllamaService } from '../../src/modules/ai/embeddings/ollama.service';

jest.setTimeout(30000);

describe('Sprint 12 Phase 6: Attrition Prediction Intelligence Integration Tests', () => {
  const orgId = '77777777-7777-4777-8777-777777777777';
  const userId = '88888888-8888-4888-8888-888888888888';
  const sessionId = '99999999-9999-4999-8999-999999999999';
  const restrictedSessionId = '11111111-2222-4333-8444-555555555555';

  const employeeId = 'emp-1111-1111-1111-111111111111';
  const departmentId = 'dept-3333-3333-3333-333333333333';
  const assessmentId = 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee';

  let ownerToken: string;
  let restrictedToken: string;

  const mockEmployee = {
    id: employeeId,
    employeeCode: 'NEX-801',
    organizationId: orgId,
    status: 'ACTIVE',
    designation: { id: 'desig-current', title: 'Senior Contributor', level: 4 },
    department: { id: departmentId, name: 'Cloud Infrastructure' },
    user: { firstName: 'Diana', lastName: 'Prince', email: 'diana.prince@nexus-ai.io' },
    goals: [
      { id: 'g-1', title: 'Kubernetes Cluster Hardening', status: 'COMPLETED' },
      { id: 'g-2', title: 'Multi-Region Replication', status: 'COMPLETED' },
    ],
    skills: [
      { id: 'sk-1', name: 'Site Reliability Engineering', proficiency: 'EXPERT' },
    ],
    employeeCertifications: [{ id: 'c-1', name: 'Certified Kubernetes Administrator' }],
    courseEnrollments: [{ id: 'e-1', status: 'COMPLETED', course: { title: 'Site Reliability' } }],
    leaveRequests: [{ id: 'lr-1', status: 'APPROVED' }],
    aiPromotionAssessments: [],
    aiRetentionInterventions: [],
  };

  const mockDepartment = {
    id: departmentId,
    organizationId: orgId,
    name: 'Cloud Infrastructure',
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

    // Fast LLM mocks to prevent test timeouts
    jest.spyOn(OllamaService.prototype, 'generateEmbedding').mockResolvedValue(new Array(768).fill(0.01));
    jest.spyOn(OllamaService.prototype, 'chatCompletion').mockResolvedValue({
      message: {
        role: 'assistant',
        content: 'Diana Prince demonstrates strong retention stability with low overall flight risk.',
      },
    } as any);

    // Default Prisma responses
    (jest.spyOn(prisma.employee, 'findFirst') as any).mockResolvedValue(mockEmployee);
    (jest.spyOn(prisma.employee, 'findMany') as any).mockResolvedValue([mockEmployee]);
    (jest.spyOn(prisma.department, 'findFirst') as any).mockResolvedValue(mockDepartment);
    (jest.spyOn(prisma.aiPromptExecution, 'create') as any).mockResolvedValue({ id: 'prompt-exec-1' });
    (jest.spyOn(prisma.aiFlightRiskHistory, 'create') as any).mockResolvedValue({ id: 'fr-hist-1' });
    (jest.spyOn(prisma.aiRetentionRecommendation, 'create') as any).mockResolvedValue({ id: 'ret-rec-1' });
  });

  // =========================================================================
  // 1. POST /api/v1/ai/attrition-intelligence/assess
  // =========================================================================
  describe('1. POST /api/v1/ai/attrition-intelligence/assess', () => {
    it('should reject request when AI feature flag is disabled (403)', async () => {
      jest.spyOn(featuresService, 'isFeatureEnabled').mockImplementation((_orgId, key) => {
        if (key === FeatureFlagKey.HRMS) return Promise.resolve(true);
        if (key === FeatureFlagKey.AI_WORKFORCE_INTELLIGENCE) return Promise.resolve(false);
        return Promise.resolve(false);
      });

      const res = await request(app)
        .post('/api/v1/ai/attrition-intelligence/assess')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ employeeId });

      expect(res.status).toBe(403);
    });

    it('should reject request when user lacks ai.attrition.assess permission (403)', async () => {
      const res = await request(app)
        .post('/api/v1/ai/attrition-intelligence/assess')
        .set('Authorization', `Bearer ${restrictedToken}`)
        .send({ employeeId });

      expect(res.status).toBe(403);
    });

    it('should return 422 when employeeId is missing', async () => {
      const res = await request(app)
        .post('/api/v1/ai/attrition-intelligence/assess')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({});

      expect(res.status).toBe(422);
      expect(res.body.success).toBe(false);
    });

    it('should return 404 when employee is not found', async () => {
      (jest.spyOn(prisma.employee, 'findFirst') as any).mockResolvedValueOnce(null);

      const res = await request(app)
        .post('/api/v1/ai/attrition-intelligence/assess')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ employeeId: 'missing-emp' });

      expect(res.status).toBe(404);
    });

    it('should evaluate attrition flight risk with grounded 8-dimension scores (200)', async () => {
      (jest.spyOn(prisma.aiAttritionAssessment, 'create') as any).mockResolvedValueOnce({
        id: assessmentId,
        assessedAt: new Date(),
      });

      const res = await request(app)
        .post('/api/v1/ai/attrition-intelligence/assess')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ employeeId });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.employeeId).toBe(employeeId);
      expect(res.body.data.fullName).toBe('Diana Prince');
      expect(res.body.data.riskScore).toBeGreaterThanOrEqual(0);
      expect(res.body.data.riskLevel).toBeDefined();
      expect(res.body.data.scores).toHaveLength(8);
      expect(res.body.data.sources.length).toBeGreaterThan(0);
    });
  });

  // =========================================================================
  // 2. GET /api/v1/ai/attrition-intelligence/employee/:id
  // =========================================================================
  describe('2. GET /api/v1/ai/attrition-intelligence/employee/:id', () => {
    it('should retrieve latest employee attrition assessment (200)', async () => {
      (jest.spyOn(prisma.aiAttritionAssessment, 'findFirst') as any).mockResolvedValueOnce({
        id: assessmentId,
        employeeId,
        riskScore: 28.5,
        riskLevel: AiFlightRiskLevel.LOW_RISK,
        supportingEvidence: 'Low risk markers confirmed.',
        positiveIndicators: ['Consistent deliveries'],
        negativeIndicators: ['None'],
        recommendedActions: ['Quarterly review'],
        confidenceScore: 0.94,
        assessedAt: new Date(),
        scores: [
          { category: 'ENGAGEMENT', score: 22, weight: 0.25, weightedScore: 5.5, rationale: 'Active OKRs' },
        ],
        employee: mockEmployee,
      });

      const res = await request(app)
        .get(`/api/v1/ai/attrition-intelligence/employee/${employeeId}`)
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.assessmentId).toBe(assessmentId);
      expect(res.body.data.riskScore).toBe(28.5);
    });

    it('should return 404 when no assessment exists for employee', async () => {
      (jest.spyOn(prisma.aiAttritionAssessment, 'findFirst') as any).mockResolvedValueOnce(null);

      const res = await request(app)
        .get(`/api/v1/ai/attrition-intelligence/employee/${employeeId}`)
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(404);
    });
  });

  // =========================================================================
  // 3. POST /api/v1/ai/attrition-intelligence/retention-plan
  // =========================================================================
  describe('3. POST /api/v1/ai/attrition-intelligence/retention-plan', () => {
    it('should generate proactive retention plan and recommendations (200)', async () => {
      const res = await request(app)
        .post('/api/v1/ai/attrition-intelligence/retention-plan')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          employeeId,
          targetUrgency: 'HIGH',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.employeeId).toBe(employeeId);
      expect(res.body.data.recommendations.length).toBeGreaterThanOrEqual(3);
      expect(res.body.data.sources.length).toBeGreaterThan(0);
    });
  });

  // =========================================================================
  // 4. POST /api/v1/ai/attrition-intelligence/department-risk
  // =========================================================================
  describe('4. POST /api/v1/ai/attrition-intelligence/department-risk', () => {
    it('should evaluate department flight risk metrics and distribution (200)', async () => {
      const res = await request(app)
        .post('/api/v1/ai/attrition-intelligence/department-risk')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          departmentId,
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.departmentName).toBe('Cloud Infrastructure');
      expect(res.body.data.totalEmployees).toBe(1);
      expect(res.body.data.riskDistribution).toBeDefined();
    });
  });

  // =========================================================================
  // 5. POST /api/v1/ai/attrition-intelligence/interventions
  // =========================================================================
  describe('5. POST /api/v1/ai/attrition-intelligence/interventions', () => {
    it('should create retention intervention successfully (201)', async () => {
      (jest.spyOn(prisma.aiRetentionIntervention, 'create') as any).mockResolvedValueOnce({
        id: 'interv-uuid-1',
        employeeId,
        interventionType: AiRetentionInterventionType.COMPENSATION_REVIEW,
        status: 'PLANNED',
        ownerId: userId,
        details: 'Review equity and salary band',
        createdAt: new Date(),
      });

      const res = await request(app)
        .post('/api/v1/ai/attrition-intelligence/interventions')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          employeeId,
          interventionType: 'COMPENSATION_REVIEW',
          details: 'Review equity and salary band',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.interventionId).toBe('interv-uuid-1');
      expect(res.body.data.interventionType).toBe('COMPENSATION_REVIEW');
    });

    it('should return 422 if interventionType is invalid', async () => {
      const res = await request(app)
        .post('/api/v1/ai/attrition-intelligence/interventions')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          employeeId,
          interventionType: 'INVALID_TYPE',
          details: 'Review details',
        });

      expect(res.status).toBe(422);
    });
  });

  // =========================================================================
  // 6. GET /api/v1/ai/attrition-intelligence/history
  // =========================================================================
  describe('6. GET /api/v1/ai/attrition-intelligence/history', () => {
    it('should retrieve historical attrition assessments (200)', async () => {
      (jest.spyOn(prisma.aiAttritionAssessment, 'findMany') as any).mockResolvedValueOnce([
        {
          id: assessmentId,
          employeeId,
          riskScore: 30,
          riskLevel: AiFlightRiskLevel.LOW_RISK,
          scores: [],
          employee: mockEmployee,
        },
      ]);

      const res = await request(app)
        .get(`/api/v1/ai/attrition-intelligence/history?employeeId=${employeeId}&limit=10`)
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(1);
    });
  });

  // =========================================================================
  // 7. POST /api/v1/ai/attrition-intelligence/feedback
  // =========================================================================
  describe('7. POST /api/v1/ai/attrition-intelligence/feedback', () => {
    it('should record review feedback successfully (201)', async () => {
      (jest.spyOn(prisma.aiAttritionAssessment, 'findFirst') as any).mockResolvedValueOnce({
        id: assessmentId,
        organizationId: orgId,
      });

      const res = await request(app)
        .post('/api/v1/ai/attrition-intelligence/feedback')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          assessmentId,
          rating: 5,
          comments: 'High fidelity risk indicators accurately mapped.',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.assessmentId).toBe(assessmentId);
      expect(res.body.data.rating).toBe(5);
    });

    it('should return 404 if assessment does not exist', async () => {
      (jest.spyOn(prisma.aiAttritionAssessment, 'findFirst') as any).mockResolvedValueOnce(null);

      const res = await request(app)
        .post('/api/v1/ai/attrition-intelligence/feedback')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          assessmentId,
          rating: 4,
        });

      expect(res.status).toBe(404);
    });
  });
});
