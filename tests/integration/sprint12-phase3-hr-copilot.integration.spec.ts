import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/config/database';
import { jwtService } from '../../src/core/auth/jwt.service';
import { ALL_PERMISSIONS, SystemRole } from '../../src/core/rbac/rbac.constants';
import { FeatureFlagKey } from '../../src/modules/features/features.constants';
import { featuresService } from '../../src/modules/features/features.service';
import { QdrantRepository } from '../../src/modules/ai/vector-db/qdrant.repository';
import {
  AiConversationStatus,
  AiMessageRole,
  CopilotIntent,
} from '../../src/modules/ai/copilots/hr-copilot/hr-copilot.types';
import { OllamaService } from '../../src/modules/ai/embeddings/ollama.service';

jest.setTimeout(30000);

describe('Sprint 12 Phase 3: HR Copilot Integration Tests', () => {
  const orgId = '77777777-7777-4777-8777-777777777777';
  const userId = '88888888-8888-4888-8888-888888888888';
  const sessionId = '99999999-9999-4999-8999-999999999999';
  const restrictedSessionId = '11111111-2222-4333-8444-555555555555';

  let ownerToken: string;
  let restrictedToken: string;

  beforeEach(() => {
    jest.clearAllMocks();
    QdrantRepository.clearMemoryStore();

    ownerToken = jwtService.generateAccessToken({
      sub: userId,
      orgId,
      email: 'hr-director@nexus-ai.io',
      sessionId,
      roles: [SystemRole.ORGANIZATION_OWNER],
      permissions: ALL_PERMISSIONS.map((p) => p.name),
    });

    restrictedToken = jwtService.generateAccessToken({
      sub: userId,
      orgId,
      email: 'restricted-user@nexus-ai.io',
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
          email: isRestricted ? 'restricted-user@nexus-ai.io' : 'hr-director@nexus-ai.io',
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

    // Default feature flags: both HRMS and AI_WORKFORCE_INTELLIGENCE enabled
    jest.spyOn(featuresService, 'isFeatureEnabled').mockImplementation((_orgId, key) => {
      if (key === FeatureFlagKey.HRMS || key === FeatureFlagKey.AI_WORKFORCE_INTELLIGENCE) {
        return Promise.resolve(true);
      }
      return Promise.resolve(false);
    });
  });

  // =========================================================================
  // 1. POST /api/v1/ai/hr-copilot/chat
  // =========================================================================
  describe('1. POST /api/v1/ai/hr-copilot/chat', () => {
    it('should reject request when AI feature flag is disabled (403)', async () => {
      jest.spyOn(featuresService, 'isFeatureEnabled').mockImplementation((_orgId, key) => {
        if (key === FeatureFlagKey.HRMS) return Promise.resolve(true);
        if (key === FeatureFlagKey.AI_WORKFORCE_INTELLIGENCE) return Promise.resolve(false);
        return Promise.resolve(false);
      });

      const res = await request(app)
        .post('/api/v1/ai/hr-copilot/chat')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ query: 'What is the leave policy?' });

      expect(res.status).toBe(403);
    });

    it('should reject request when user lacks ai.copilot.chat permission (403)', async () => {
      const res = await request(app)
        .post('/api/v1/ai/hr-copilot/chat')
        .set('Authorization', `Bearer ${restrictedToken}`)
        .send({ query: 'What is the leave policy?' });

      expect(res.status).toBe(403);
    });

    it('should return 422 when query is empty or invalid', async () => {
      const res = await request(app)
        .post('/api/v1/ai/hr-copilot/chat')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ query: '' });

      expect(res.status).toBe(422);
      expect(res.body.success).toBe(false);
    });

    it('should successfully answer policy question with RAG grounding and citations (200)', async () => {
      // Seed vector in memory store
      const qdrant = new QdrantRepository();
      await qdrant.upsertPoints('policies', [
        {
          id: 'point-101',
          vector: new Array(768).fill(0.08),
          payload: {
            organizationId: orgId,
            sourceId: 'doc-leave-policy',
            chunkId: 'chk-leave-1',
            title: 'Global Leave Policy 2026',
            sourceType: 'POLICY',
            collectionName: 'policies',
            chunkIndex: 0,
            content: 'Employees are entitled to 20 days paid annual leave and 10 days sick leave annually.',
            createdAt: new Date().toISOString(),
          },
        },
      ]);

      const mockConv = {
        id: '22222222-2222-4222-8222-222222222222',
        organizationId: orgId,
        userId,
        title: 'Global Leave Policy Inquiry',
        status: AiConversationStatus.ACTIVE,
        startedAt: new Date(),
        endedAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockMsg = {
        id: '33333333-3333-4333-8333-333333333333',
        conversationId: mockConv.id,
        role: AiMessageRole.ASSISTANT,
        content: 'Based on verified organization records: Employees are entitled to 20 days paid annual leave and 10 days sick leave annually.',
        tokens: 35,
        citations: [],
        confidenceScore: 0.94,
        createdAt: new Date(),
      };

      jest.spyOn(prisma.aiConversation, 'create').mockResolvedValue(mockConv as any);
      jest.spyOn(prisma.aiConversation, 'findFirst').mockResolvedValue(null);
      jest.spyOn(prisma.aiMessage, 'create').mockResolvedValue(mockMsg as any);
      jest.spyOn(prisma.aiPromptExecution, 'create').mockResolvedValue({ id: 'exec-1' } as any);
      jest.spyOn(OllamaService.prototype, 'generateEmbedding').mockResolvedValue(
        new Array(768).fill(0.08)
      );
      jest.spyOn(OllamaService.prototype, 'chatCompletion').mockResolvedValue({
        message: {
          role: 'assistant',
          content: 'Based on verified organization records: Employees are entitled to 20 days paid annual leave and 10 days sick leave annually.',
        },
        totalDuration: 150,
      });

      const res = await request(app)
        .post('/api/v1/ai/hr-copilot/chat')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          query: 'What is the leave policy for annual and sick leave?',
          targetCollection: 'policies',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toBeDefined();
      expect(res.body.data.conversationId).toBe(mockConv.id);
      expect(res.body.data.messageId).toBe(mockMsg.id);
      expect(res.body.data.intent).toBe(CopilotIntent.POLICY_QUESTION);
      expect(res.body.data.answer).toBeDefined();
      expect(res.body.data.confidenceScore).toBeGreaterThan(0.7);
      expect(Array.isArray(res.body.data.sources)).toBe(true);
    });
  });

  // =========================================================================
  // 2. POST /api/v1/ai/hr-copilot/employee-summary
  // =========================================================================
  describe('2. POST /api/v1/ai/hr-copilot/employee-summary', () => {
    it('should return 422 if employeeId is missing', async () => {
      const res = await request(app)
        .post('/api/v1/ai/hr-copilot/employee-summary')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({});

      expect(res.status).toBe(422);
    });

    it('should return 404 when employee is not found in tenant', async () => {
      jest.spyOn(prisma.employee, 'findFirst').mockResolvedValue(null);

      const res = await request(app)
        .post('/api/v1/ai/hr-copilot/employee-summary')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ employeeId: 'non-existent-emp-id' });

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });

    it('should generate comprehensive employee summary across multiple modules (200)', async () => {
      const mockProfile = {
        id: 'emp-uuid-1',
        organizationId: orgId,
        employeeCode: 'EMP-001',
        user: { firstName: 'Sarah', lastName: 'Connor' },
        department: { name: 'Cyber Defense' },
        designation: { title: 'Principal Security Architect' },
        skills: [
          { skillName: 'Kubernetes', skillLevel: 'EXPERT' },
          { skillName: 'Penetration Testing', skillLevel: 'ADVANCED' },
        ],
        goals: [
          { status: 'COMPLETED', title: 'Achieve SOC 2 Type II Compliance' },
          { status: 'IN_PROGRESS', title: 'Zero Trust Network Architecture rollout' },
        ],
        courseEnrollments: [{ id: 'enr-1', course: { title: 'Advanced Threat Hunting' } }],
        employeeCertifications: [{ id: 'cert-1', name: 'CISSP' }],
      };

      jest.spyOn(prisma.employee, 'findFirst').mockResolvedValue(mockProfile as any);

      const res = await request(app)
        .post('/api/v1/ai/hr-copilot/employee-summary')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ employeeId: 'emp-uuid-1', includePrivateNotes: false });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.employeeId).toBe('emp-uuid-1');
      expect(res.body.data.fullName).toBe('Sarah Connor');
      expect(res.body.data.department).toBe('Cyber Defense');
      expect(res.body.data.designation).toBe('Principal Security Architect');
      expect(res.body.data.executiveSummary).toContain('Sarah Connor');
      expect(res.body.data.strengths.length).toBeGreaterThan(0);
      expect(res.body.data.metrics.goalsCompleted).toBe(1);
      expect(res.body.data.metrics.activeGoals).toBe(1);
      expect(res.body.data.metrics.coursesEnrolled).toBe(1);
      expect(res.body.data.metrics.certificationsEarned).toBe(1);
    });
  });

  // =========================================================================
  // 3. POST /api/v1/ai/hr-copilot/development-plan
  // =========================================================================
  describe('3. POST /api/v1/ai/hr-copilot/development-plan', () => {
    it('should generate 30-60-90 day professional development plan (200)', async () => {
      const res = await request(app)
        .post('/api/v1/ai/hr-copilot/development-plan')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          roleTitle: 'Senior Software Engineer',
          targetRole: 'Staff Software Architect',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.targetRole).toBe('Staff Software Architect');
      expect(res.body.data.milestones).toHaveLength(3);
      expect(res.body.data.milestones[0].timeframe).toBe('30_DAYS');
      expect(res.body.data.milestones[1].timeframe).toBe('60_DAYS');
      expect(res.body.data.milestones[2].timeframe).toBe('90_DAYS');
      expect(res.body.data.coreSkills).toBeDefined();
      expect(res.body.data.recommendedCertifications).toBeDefined();
      expect(res.body.data.confidenceScore).toBeGreaterThan(0.85);
    });
  });

  // =========================================================================
  // 4. POST /api/v1/ai/hr-copilot/training-recommendations
  // =========================================================================
  describe('4. POST /api/v1/ai/hr-copilot/training-recommendations', () => {
    it('should recommend prioritized courses grounded in LMS catalog (200)', async () => {
      jest.spyOn(prisma.course, 'findMany').mockResolvedValue([
        {
          id: 'course-arch-1',
          title: 'Cloud Native Microservices Architecture',
          durationMinutes: 360,
          category: { name: 'Software Architecture' },
        } as any,
      ]);

      const res = await request(app)
        .post('/api/v1/ai/hr-copilot/training-recommendations')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ targetSkill: 'Cloud Native Architecture' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.recommendations).toHaveLength(1);
      expect(res.body.data.recommendations[0].courseTitle).toBe('Cloud Native Microservices Architecture');
      expect(res.body.data.recommendations[0].priority).toBe('HIGH');
      expect(res.body.data.confidenceScore).toBeGreaterThan(0.8);
      expect(res.body.data.sources).toBeDefined();
    });
  });

  // =========================================================================
  // 5. GET /api/v1/ai/hr-copilot/suggestions
  // =========================================================================
  describe('5. GET /api/v1/ai/hr-copilot/suggestions', () => {
    it('should return curated copilot prompt suggestions (200)', async () => {
      const res = await request(app)
        .get('/api/v1/ai/hr-copilot/suggestions')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThanOrEqual(5);
      expect(res.body.data[0].prompt).toBeDefined();
      expect(res.body.data[0].category).toBeDefined();
      expect(res.body.data[0].intent).toBeDefined();
    });
  });

  // =========================================================================
  // 6. GET /api/v1/ai/hr-copilot/history
  // =========================================================================
  describe('6. GET /api/v1/ai/hr-copilot/history', () => {
    it('should reject request when user lacks ai.copilot.history permission (403)', async () => {
      const res = await request(app)
        .get('/api/v1/ai/hr-copilot/history')
        .set('Authorization', `Bearer ${restrictedToken}`);

      expect(res.status).toBe(403);
    });

    it('should retrieve conversation history for current authenticated user (200)', async () => {
      const mockHistory = [
        {
          id: 'conv-101',
          organizationId: orgId,
          userId,
          title: 'Remote Work Policy Discussion',
          status: AiConversationStatus.ACTIVE,
          startedAt: new Date(),
          endedAt: null,
          createdAt: new Date(),
          updatedAt: new Date(),
          messages: [
            {
              id: 'msg-1',
              role: AiMessageRole.USER,
              content: 'What is the hybrid policy?',
              createdAt: new Date(),
            },
          ],
        },
      ];

      jest.spyOn(prisma.aiConversation, 'findMany').mockResolvedValue(mockHistory as any);

      const res = await request(app)
        .get('/api/v1/ai/hr-copilot/history?limit=10')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].id).toBe('conv-101');
      expect(res.body.data[0].title).toBe('Remote Work Policy Discussion');
    });
  });

  // =========================================================================
  // 7. POST /api/v1/ai/hr-copilot/feedback
  // =========================================================================
  describe('7. POST /api/v1/ai/hr-copilot/feedback', () => {
    const validMessageId = '44444444-4444-4444-8444-444444444444';

    it('should reject feedback when user lacks ai.copilot.feedback permission (403)', async () => {
      const res = await request(app)
        .post('/api/v1/ai/hr-copilot/feedback')
        .set('Authorization', `Bearer ${restrictedToken}`)
        .send({
          messageId: validMessageId,
          rating: 5,
        });

      expect(res.status).toBe(403);
    });

    it('should return 422 when rating is out of range (e.g. 6 or negative)', async () => {
      const res = await request(app)
        .post('/api/v1/ai/hr-copilot/feedback')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          messageId: validMessageId,
          rating: 6,
        });

      expect(res.status).toBe(422);
    });

    it('should save user feedback and rating for a copilot response (201)', async () => {
      const mockFeedback = {
        id: 'fb-uuid-1',
        messageId: validMessageId,
        userId,
        rating: 5,
        comments: 'Extremely accurate and clear citations.',
        submittedAt: new Date(),
      };

      jest.spyOn(prisma.aiCopilotFeedback, 'create').mockResolvedValue(mockFeedback as any);

      const res = await request(app)
        .post('/api/v1/ai/hr-copilot/feedback')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          messageId: validMessageId,
          rating: 5,
          comments: 'Extremely accurate and clear citations.',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBe('fb-uuid-1');
      expect(res.body.data.rating).toBe(5);
      expect(res.body.data.comments).toBe('Extremely accurate and clear citations.');
    });
  });
});
