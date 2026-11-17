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
  RecruiterIntent,
  AiHiringRecommendationType,
} from '../../src/modules/ai/copilots/recruiter-copilot/recruiter-copilot.types';
import { OllamaService } from '../../src/modules/ai/embeddings/ollama.service';

jest.setTimeout(30000);

describe('Sprint 12 Phase 4: Recruiter Copilot Integration Tests', () => {
  const orgId = '77777777-7777-4777-8777-777777777777';
  const userId = '88888888-8888-4888-8888-888888888888';
  const sessionId = '99999999-9999-4999-8999-999999999999';
  const restrictedSessionId = '11111111-2222-4333-8444-555555555555';

  const candidateId = 'cand-1111-1111-1111-111111111111';
  const candidateId2 = 'cand-2222-2222-2222-222222222222';
  const requisitionId = 'req-3333-3333-3333-333333333333';

  let ownerToken: string;
  let restrictedToken: string;

  beforeEach(() => {
    jest.clearAllMocks();
    QdrantRepository.clearMemoryStore();

    ownerToken = jwtService.generateAccessToken({
      sub: userId,
      orgId,
      email: 'recruiting-lead@nexus-ai.io',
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
          email: isRestricted ? 'restricted-user@nexus-ai.io' : 'recruiting-lead@nexus-ai.io',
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
  // 1. POST /api/v1/ai/recruiter-copilot/chat
  // =========================================================================
  describe('1. POST /api/v1/ai/recruiter-copilot/chat', () => {
    it('should reject request when AI feature flag is disabled (403)', async () => {
      jest.spyOn(featuresService, 'isFeatureEnabled').mockImplementation((_orgId, key) => {
        if (key === FeatureFlagKey.HRMS) return Promise.resolve(true);
        if (key === FeatureFlagKey.AI_WORKFORCE_INTELLIGENCE) return Promise.resolve(false);
        return Promise.resolve(false);
      });

      const res = await request(app)
        .post('/api/v1/ai/recruiter-copilot/chat')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ query: 'Summarize candidate pool for Senior Engineer' });

      expect(res.status).toBe(403);
    });

    it('should reject request when user lacks ai.recruiter.chat permission (403)', async () => {
      const res = await request(app)
        .post('/api/v1/ai/recruiter-copilot/chat')
        .set('Authorization', `Bearer ${restrictedToken}`)
        .send({ query: 'Summarize candidate pool for Senior Engineer' });

      expect(res.status).toBe(403);
    });

    it('should return 422 when query is empty or invalid', async () => {
      const res = await request(app)
        .post('/api/v1/ai/recruiter-copilot/chat')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ query: '' });

      expect(res.status).toBe(422);
      expect(res.body.success).toBe(false);
    });

    it('should successfully answer recruiter query with citations and intent detection (200)', async () => {
      const mockConv = {
        id: '22222222-2222-4222-8222-222222222222',
        organizationId: orgId,
        userId,
        title: 'Candidate Review Inquiry',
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
        content: 'Elena Rostova is an experienced software engineer with a 88% match score.',
        tokens: 30,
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
          content: 'Elena Rostova is an experienced software engineer with a 88% match score.',
        },
        totalDuration: 120,
      });

      const res = await request(app)
        .post('/api/v1/ai/recruiter-copilot/chat')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          query: 'Summarize candidate Elena Rostova background and match score',
          targetCollection: 'recruitment',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.conversationId).toBe(mockConv.id);
      expect(res.body.data.messageId).toBe(mockMsg.id);
      expect(res.body.data.intent).toBe(RecruiterIntent.RESUME_SUMMARY);
      expect(res.body.data.answer).toBeDefined();
      expect(res.body.data.confidenceScore).toBeGreaterThan(0.7);
    });
  });

  // =========================================================================
  // 2. POST /api/v1/ai/recruiter-copilot/resume-summary
  // =========================================================================
  describe('2. POST /api/v1/ai/recruiter-copilot/resume-summary', () => {
    it('should return 422 if candidateId is missing', async () => {
      const res = await request(app)
        .post('/api/v1/ai/recruiter-copilot/resume-summary')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({});

      expect(res.status).toBe(422);
    });

    it('should return 404 when candidate is not found in tenant', async () => {
      jest.spyOn(prisma.candidate, 'findFirst').mockResolvedValue(null);

      const res = await request(app)
        .post('/api/v1/ai/recruiter-copilot/resume-summary')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ candidateId: 'non-existent-candidate-id' });

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });

    it('should analyze candidate profile and return structured intelligence dossier (200)', async () => {
      const mockCandidate = {
        id: candidateId,
        organizationId: orgId,
        firstName: 'Elena',
        lastName: 'Rostova',
        headline: 'Staff Infrastructure Architect',
        experienceYears: 5.5,
        currentCompany: 'Nova Networks',
        currentTitle: 'Lead Cloud Architect',
        skills: [
          { name: 'Kubernetes', category: 'TECHNICAL', proficiency: 'EXPERT', years: 5 },
          { name: 'TypeScript', category: 'TECHNICAL', proficiency: 'ADVANCED', years: 4 },
        ],
        applications: [],
        documents: [],
        activities: [],
      };

      jest.spyOn(prisma.candidate, 'findFirst').mockResolvedValue(mockCandidate as any);
      jest.spyOn(prisma.aiCandidateAnalysis, 'create').mockResolvedValue({ id: 'ana-1' } as any);

      const res = await request(app)
        .post('/api/v1/ai/recruiter-copilot/resume-summary')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ candidateId });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.candidateId).toBe(candidateId);
      expect(res.body.data.fullName).toBe('Elena Rostova');
      expect(res.body.data.currentCompany).toBe('Nova Networks');
      expect(res.body.data.skills.length).toBeGreaterThanOrEqual(2);
      expect(res.body.data.strengths.length).toBeGreaterThan(0);
      expect(res.body.data.experienceBreakdown.length).toBeGreaterThan(0);
    });
  });

  // =========================================================================
  // 3. POST /api/v1/ai/recruiter-copilot/match-candidate
  // =========================================================================
  describe('3. POST /api/v1/ai/recruiter-copilot/match-candidate', () => {
    it('should return 422 if requisitionId is missing', async () => {
      const res = await request(app)
        .post('/api/v1/ai/recruiter-copilot/match-candidate')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ candidateId });

      expect(res.status).toBe(422);
    });

    it('should match candidate against requisition requirements and return fit scores (200)', async () => {
      const mockCandidate = {
        id: candidateId,
        firstName: 'Elena',
        lastName: 'Rostova',
        experienceYears: 5.5,
        skills: ['TypeScript', 'Node.js', 'PostgreSQL', 'Docker', 'AWS'],
      };

      const mockRequisition = {
        id: requisitionId,
        title: 'Senior Distributed Systems Engineer',
        requisitionNumber: 'REQ-2026-0099',
        skillsRequired: ['TypeScript', 'Node.js', 'PostgreSQL', 'AWS', 'Kubernetes'],
        department: { name: 'Core Platform' },
      };

      jest.spyOn(prisma.candidate, 'findFirst').mockResolvedValue(mockCandidate as any);
      jest.spyOn(prisma.jobRequisition, 'findFirst').mockResolvedValue(mockRequisition as any);
      jest.spyOn(prisma.aiCandidateMatch, 'upsert').mockResolvedValue({ id: 'match-1' } as any);

      const res = await request(app)
        .post('/api/v1/ai/recruiter-copilot/match-candidate')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ candidateId, requisitionId });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.candidateId).toBe(candidateId);
      expect(res.body.data.requisitionId).toBe(requisitionId);
      expect(res.body.data.matchScore).toBeGreaterThan(70);
      expect(res.body.data.matchedSkills).toContain('typescript');
      expect(res.body.data.missingSkills).toContain('kubernetes');
      expect(res.body.data.recommendation).toBeDefined();
    });
  });

  // =========================================================================
  // 4. POST /api/v1/ai/recruiter-copilot/interview-questions
  // =========================================================================
  describe('4. POST /api/v1/ai/recruiter-copilot/interview-questions', () => {
    it('should generate structured technical and scenario questions (200)', async () => {
      const mockCandidate = {
        id: candidateId,
        firstName: 'Elena',
        lastName: 'Rostova',
        headline: 'Senior Backend Engineer',
        currentCompany: 'Nova Networks',
      };

      const mockRequisition = {
        id: requisitionId,
        title: 'Senior Distributed Systems Engineer',
      };

      jest.spyOn(prisma.candidate, 'findFirst').mockResolvedValue(mockCandidate as any);
      jest.spyOn(prisma.jobRequisition, 'findFirst').mockResolvedValue(mockRequisition as any);
      jest.spyOn(prisma.aiInterviewQuestionSet, 'create').mockResolvedValue({ id: 'qs-1' } as any);

      const res = await request(app)
        .post('/api/v1/ai/recruiter-copilot/interview-questions')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ candidateId, requisitionId });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.candidateName).toBe('Elena Rostova');
      expect(res.body.data.technicalQuestions.length).toBeGreaterThan(0);
      expect(res.body.data.behavioralQuestions.length).toBeGreaterThan(0);
      expect(res.body.data.scenarioQuestions.length).toBeGreaterThan(0);
      expect(res.body.data.leadershipQuestions.length).toBeGreaterThan(0);
      expect(res.body.data.roleSpecificQuestions.length).toBeGreaterThan(0);
      expect(res.body.data.focusAreas.length).toBeGreaterThan(0);
    });
  });

  // =========================================================================
  // 5. POST /api/v1/ai/recruiter-copilot/candidate-comparison
  // =========================================================================
  describe('5. POST /api/v1/ai/recruiter-copilot/candidate-comparison', () => {
    it('should reject comparison when fewer than 2 candidate IDs are provided (422)', async () => {
      const res = await request(app)
        .post('/api/v1/ai/recruiter-copilot/candidate-comparison')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ candidateIds: [candidateId] });

      expect(res.status).toBe(422);
    });

    it('should execute comparative side-by-side evaluation between finalists (200)', async () => {
      const mockCandidates = [
        {
          id: candidateId,
          firstName: 'Elena',
          lastName: 'Rostova',
          currentTitle: 'Lead Cloud Architect',
          experienceYears: 6.0,
          applications: [],
        },
        {
          id: candidateId2,
          firstName: 'Marcus',
          lastName: 'Vance',
          currentTitle: 'Staff Backend Engineer',
          experienceYears: 5.0,
          applications: [],
        },
      ];

      jest.spyOn(prisma.candidate, 'findMany').mockResolvedValue(mockCandidates as any);
      jest.spyOn(prisma.aiCandidateComparison, 'create').mockResolvedValue({ id: 'comp-1' } as any);

      const res = await request(app)
        .post('/api/v1/ai/recruiter-copilot/candidate-comparison')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ candidateIds: [candidateId, candidateId2] });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.candidates).toHaveLength(2);
      expect(res.body.data.skillComparison.length).toBeGreaterThan(0);
      expect(res.body.data.strengthMatrix['Elena Rostova']).toBeDefined();
      expect(res.body.data.recommendedCandidateId).toBe(candidateId);
    });
  });

  // =========================================================================
  // 6. POST /api/v1/ai/recruiter-copilot/hiring-recommendation
  // =========================================================================
  describe('6. POST /api/v1/ai/recruiter-copilot/hiring-recommendation', () => {
    it('should generate explainable hiring recommendation with scorecard (200)', async () => {
      const mockCandidate = {
        id: candidateId,
        firstName: 'Elena',
        lastName: 'Rostova',
        experienceYears: 5.5,
        skills: ['TypeScript', 'Node.js', 'PostgreSQL', 'Docker', 'AWS'],
      };

      const mockRequisition = {
        id: requisitionId,
        title: 'Senior Distributed Systems Engineer',
        requisitionNumber: 'REQ-2026-0099',
        skillsRequired: ['TypeScript', 'Node.js', 'PostgreSQL', 'AWS', 'Docker'],
        department: { name: 'Core Platform' },
      };

      jest.spyOn(prisma.candidate, 'findFirst').mockResolvedValue(mockCandidate as any);
      jest.spyOn(prisma.jobRequisition, 'findFirst').mockResolvedValue(mockRequisition as any);
      jest.spyOn(prisma.aiCandidateMatch, 'upsert').mockResolvedValue({ id: 'match-1' } as any);
      jest.spyOn(prisma.aiHiringRecommendation, 'create').mockResolvedValue({ id: 'rec-1' } as any);

      const res = await request(app)
        .post('/api/v1/ai/recruiter-copilot/hiring-recommendation')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ candidateId, requisitionId });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.candidateName).toBe('Elena Rostova');
      expect(res.body.data.recommendation).toBe(AiHiringRecommendationType.STRONG_HIRE);
      expect(res.body.data.scorecard.overallWeightedScore).toBeGreaterThanOrEqual(80);
      expect(res.body.data.reasoning).toContain('Elena Rostova');
      expect(res.body.data.nextSteps.length).toBeGreaterThan(0);
    });
  });

  // =========================================================================
  // 7. GET /api/v1/ai/recruiter-copilot/suggestions
  // =========================================================================
  describe('7. GET /api/v1/ai/recruiter-copilot/suggestions', () => {
    it('should return curated recruiter copilot suggestions (200)', async () => {
      const res = await request(app)
        .get('/api/v1/ai/recruiter-copilot/suggestions')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThanOrEqual(5);
      expect(res.body.data[0].prompt).toBeDefined();
      expect(res.body.data[0].category).toBeDefined();
    });
  });

  // =========================================================================
  // 8. GET /api/v1/ai/recruiter-copilot/history
  // =========================================================================
  describe('8. GET /api/v1/ai/recruiter-copilot/history', () => {
    it('should retrieve conversation history for user (200)', async () => {
      const mockHistory = [
        {
          id: 'conv-rec-1',
          organizationId: orgId,
          userId,
          title: 'Candidate Review Inquiry',
          status: AiConversationStatus.ACTIVE,
          startedAt: new Date(),
          endedAt: null,
          createdAt: new Date(),
          updatedAt: new Date(),
          messages: [],
        },
      ];

      jest.spyOn(prisma.aiConversation, 'findMany').mockResolvedValue(mockHistory as any);

      const res = await request(app)
        .get('/api/v1/ai/recruiter-copilot/history?limit=10')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].title).toBe('Candidate Review Inquiry');
    });
  });

  // =========================================================================
  // 9. POST /api/v1/ai/recruiter-copilot/feedback
  // =========================================================================
  describe('9. POST /api/v1/ai/recruiter-copilot/feedback', () => {
    const validMessageId = '44444444-4444-4444-8444-444444444444';

    it('should return 422 when rating is out of range', async () => {
      const res = await request(app)
        .post('/api/v1/ai/recruiter-copilot/feedback')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ messageId: validMessageId, rating: 10 });

      expect(res.status).toBe(422);
    });

    it('should save user feedback and rating (201)', async () => {
      const mockFeedback = {
        id: 'fb-1',
        messageId: validMessageId,
        userId,
        rating: 5,
        comments: 'Extremely thorough interview questions.',
        submittedAt: new Date(),
      };

      jest.spyOn(prisma.aiCopilotFeedback, 'create').mockResolvedValue(mockFeedback as any);

      const res = await request(app)
        .post('/api/v1/ai/recruiter-copilot/feedback')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          messageId: validMessageId,
          rating: 5,
          comments: 'Extremely thorough interview questions.',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.rating).toBe(5);
    });
  });
});
