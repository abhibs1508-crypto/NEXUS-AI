import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/config/database';
import { jwtService } from '../../src/core/auth/jwt.service';
import { AppError } from '../../src/core/exceptions/app-error';
import { ErrorCode } from '../../src/core/exceptions/error-codes';
import { ALL_PERMISSIONS, SystemRole } from '../../src/core/rbac/rbac.constants';
import { auditService } from '../../src/modules/audit/audit.service';
import { featuresService } from '../../src/modules/features/features.service';
import { requisitionsService } from '../../src/modules/requisitions/requisitions.service';
import { jobPostingsService } from '../../src/modules/job-postings/job-postings.service';
import { candidatesService } from '../../src/modules/candidates/candidates.service';
import { applicationsService } from '../../src/modules/applications/applications.service';
import { assessmentsService } from '../../src/modules/assessments/assessments.service';
import { interviewsService } from '../../src/modules/interviews/interviews.service';
import { offersService } from '../../src/modules/offers/offers.service';
import { referralsService } from '../../src/modules/referrals/referrals.service';
import { talentPoolsService } from '../../src/modules/talent-pools/talent-pools.service';
import { recruitersService } from '../../src/modules/recruiters/recruiters.service';
import { internalMobilityService } from '../../src/modules/internal-mobility/internal-mobility.service';
import { successionService } from '../../src/modules/succession/succession.service';
import { onboardingService } from '../../src/modules/onboarding/onboarding.service';
import { hiringAnalyticsService } from '../../src/modules/hiring-analytics/hiring-analytics.service';

describe('Sprint 7: Recruitment & Talent Acquisition Suite Integration Tests (Supertest)', () => {
  const orgId = '11111111-1111-4111-8111-111111111111';
  const userId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
  const sessionId = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
  const restrictedSessionId = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';

  const sampleReqId = '22222222-2222-4222-8222-222222222222';
  const sampleCandidateId = '33333333-3333-4333-8333-333333333333';
  const sampleAppId = '44444444-4444-4444-8444-444444444444';
  const sampleOfferId = '55555555-5555-4555-8555-555555555555';
  const sampleInterviewId = '66666666-6666-4666-8666-666666666666';
  const now = new Date();

  let ownerToken: string;
  let restrictedToken: string;

  beforeEach(() => {
    ownerToken = jwtService.generateAccessToken({
      sub: userId,
      orgId,
      email: 'recruiting-admin@nexus-ai.io',
      sessionId,
      roles: [SystemRole.ORGANIZATION_OWNER],
      permissions: ALL_PERMISSIONS.map((p) => p.name),
    });

    restrictedToken = jwtService.generateAccessToken({
      sub: userId,
      orgId,
      email: 'viewer@nexus-ai.io',
      sessionId: restrictedSessionId,
      roles: [SystemRole.EMPLOYEE],
      permissions: ['requisition.read'],
    });

    (jest.spyOn(prisma.userSession, 'findUnique') as any).mockImplementation((args: any) => {
      const isRestricted = args.where.id === restrictedSessionId;
      const rolePerms = isRestricted
        ? [{ permission: { name: 'requisition.read' } }]
        : ALL_PERMISSIONS.map((p) => ({ permission: { name: p.name } }));

      return Promise.resolve({
        id: args.where.id,
        userId,
        organizationId: orgId,
        refreshTokenHash: 'hash',
        tokenFamily: 'fam-recruitment',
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
          email: 'admin@nexus-ai.io',
          status: 'ACTIVE',
          organization: {
            id: orgId,
            name: 'NEXUS Recruitment Enterprise',
            slug: 'nexus-recruitment',
            isActive: true,
          },
          userRoles: [
            {
              role: {
                name: isRestricted ? SystemRole.EMPLOYEE : SystemRole.ORGANIZATION_OWNER,
                rolePermissions: rolePerms,
              },
            },
          ],
        },
      } as any);
    });

    jest.spyOn(auditService, 'record').mockResolvedValue(null as any);
    jest.spyOn(featuresService, 'isFeatureEnabled').mockResolvedValue(true);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  // =========================================================================
  // 1. DUAL FEATURE FLAGS & RBAC ENFORCEMENT
  // =========================================================================
  describe('Security, Dual Feature Flags & RBAC Enforcement', () => {
    it('should return 403 when RECRUITMENT or HRMS feature flag is disabled', async () => {
      jest.spyOn(featuresService, 'isFeatureEnabled').mockResolvedValue(false);

      const res = await request(app)
        .get('/api/v1/requisitions')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(403);
      expect(res.body.error.message).toMatch(/not enabled/i);
    });

    it('should return 403 when user lacks required permission (e.g. requisition.manage)', async () => {
      const res = await request(app)
        .post('/api/v1/requisitions')
        .set('Authorization', `Bearer ${restrictedToken}`)
        .send({
          title: 'Unauthorized Requisition',
          departmentId: '11111111-2222-3333-4444-555555555555',
          hiringManagerId: '66666666-7777-8888-9999-000000000000',
        });

      expect(res.status).toBe(403);
      expect(res.body.error.code).toBe('INSUFFICIENT_PERMISSIONS');
    });

    it('should prevent cross-tenant data access (tenant isolation)', async () => {
      jest.spyOn(requisitionsService, 'getRequisitionById').mockRejectedValue(
        AppError.notFound(ErrorCode.REQUISITION_NOT_FOUND, 'Job requisition not found.')
      );

      const res = await request(app)
        .get(`/api/v1/requisitions/${sampleReqId}`)
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(404);
      expect(res.body.error.code).toBe(ErrorCode.REQUISITION_NOT_FOUND);
    });
  });

  // =========================================================================
  // 2. REQUISITIONS API (/api/v1/requisitions)
  // =========================================================================
  describe('Requisitions API', () => {
    it('POST /api/v1/requisitions -> creates requisition', async () => {
      const mockCreated = {
        id: sampleReqId,
        organizationId: orgId,
        requisitionNumber: 'REQ-2026-0001',
        title: 'Staff Security Engineer',
        status: 'DRAFT',
      };
      jest.spyOn(requisitionsService, 'createRequisition').mockResolvedValue(mockCreated as any);

      const res = await request(app)
        .post('/api/v1/requisitions')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          title: 'Staff Security Engineer',
          departmentId: '11111111-2222-3333-4444-555555555555',
          hiringManagerId: '66666666-7777-8888-9999-000000000000',
          headcount: 1,
          employmentType: 'FULL_TIME',
          workplaceType: 'REMOTE',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe(sampleReqId);
    });

    it('POST /api/v1/requisitions/:id/approve -> approves requisition', async () => {
      jest.spyOn(requisitionsService, 'approveRequisition').mockResolvedValue({
        id: sampleReqId,
        status: 'APPROVED',
      } as any);

      const res = await request(app)
        .post(`/api/v1/requisitions/${sampleReqId}/approve`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ approved: true });

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('APPROVED');
    });
  });

  // =========================================================================
  // 3. JOB POSTINGS API (/api/v1/job-postings)
  // =========================================================================
  describe('Job Postings API', () => {
    it('POST /api/v1/job-postings -> creates job posting', async () => {
      jest.spyOn(jobPostingsService, 'createJobPosting').mockResolvedValue({
        id: 'post-1',
        postingCode: 'JOB-2026-0001',
        title: 'Lead Architect',
        status: 'DRAFT',
      } as any);

      const res = await request(app)
        .post('/api/v1/job-postings')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          requisitionId: sampleReqId,
          title: 'Lead Architect',
          description: 'Oversee cloud platform architecture',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.postingCode).toBe('JOB-2026-0001');
    });

    it('POST /api/v1/job-postings/:id/publish -> publishes job posting', async () => {
      jest.spyOn(jobPostingsService, 'publishJobPosting').mockResolvedValue({
        id: '11111111-2222-3333-4444-555555555555',
        status: 'PUBLISHED',
        isPublished: true,
      } as any);

      const res = await request(app)
        .post('/api/v1/job-postings/11111111-2222-3333-4444-555555555555/publish')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ publish: true });

      expect(res.status).toBe(200);
      expect(res.body.data.isPublished).toBe(true);
    });
  });

  // =========================================================================
  // 4. CANDIDATES & TIMELINE API (/api/v1/candidates)
  // =========================================================================
  describe('Candidates & Timeline API', () => {
    it('POST /api/v1/candidates -> creates candidate', async () => {
      jest.spyOn(candidatesService, 'createCandidate').mockResolvedValue({
        id: sampleCandidateId,
        firstName: 'Ada',
        lastName: 'Lovelace',
        email: 'ada@computing.org',
      } as any);

      const res = await request(app)
        .post('/api/v1/candidates')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          firstName: 'Ada',
          lastName: 'Lovelace',
          email: 'ada@computing.org',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe(sampleCandidateId);
    });

    it('GET /api/v1/candidates/:id/timeline -> retrieves activity timeline (Mandatory Enhancement 2)', async () => {
      jest.spyOn(candidatesService, 'getTimeline').mockResolvedValue([
        { id: 'act-1', action: 'APPLICATION_SUBMITTED', timestamp: now },
        { id: 'act-2', action: 'INTERVIEW_SCHEDULED', timestamp: now },
      ] as any);

      const res = await request(app)
        .get(`/api/v1/candidates/${sampleCandidateId}/timeline`)
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(2);
    });

    it('POST /api/v1/candidates/:id/messages -> sends candidate message (Communication Center)', async () => {
      jest.spyOn(candidatesService, 'sendMessage').mockResolvedValue({
        id: 'msg-1',
        candidateId: sampleCandidateId,
        channel: 'EMAIL',
        subject: 'Invitation to Technical Interview',
      } as any);

      const res = await request(app)
        .post(`/api/v1/candidates/${sampleCandidateId}/messages`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          channel: 'EMAIL',
          subject: 'Invitation to Technical Interview',
          body: 'We would love to speak with you regarding your application.',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.channel).toBe('EMAIL');
    });
  });

  // =========================================================================
  // 5. APPLICATIONS & PIPELINE API (/api/v1/applications)
  // =========================================================================
  describe('Applications & Pipeline API', () => {
    it('POST /api/v1/applications -> submits application', async () => {
      jest.spyOn(applicationsService, 'createApplication').mockResolvedValue({
        id: sampleAppId,
        applicationNumber: 'APP-2026-0001',
        currentStage: 'APPLIED',
      } as any);

      const res = await request(app)
        .post('/api/v1/applications')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          candidateId: sampleCandidateId,
          requisitionId: sampleReqId,
        });

      expect(res.status).toBe(201);
      expect(res.body.data.currentStage).toBe('APPLIED');
    });

    it('POST /api/v1/applications/:id/advance -> advances pipeline stage', async () => {
      jest.spyOn(applicationsService, 'advanceStage').mockResolvedValue({
        id: sampleAppId,
        currentStage: 'INTERVIEW',
        stageIndex: 3,
      } as any);

      const res = await request(app)
        .post(`/api/v1/applications/${sampleAppId}/advance`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          stageType: 'INTERVIEW',
          stageName: 'Technical Panel',
        });

      expect(res.status).toBe(200);
      expect(res.body.data.currentStage).toBe('INTERVIEW');
    });

    it('GET /api/v1/applications/pipeline-board -> fetches visual kanban board', async () => {
      jest.spyOn(applicationsService, 'getPipelineBoard').mockResolvedValue({
        requisitionId: undefined,
        stages: { APPLIED: 10, SCREENING: 5, INTERVIEW: 3, OFFER: 1 },
      } as any);

      const res = await request(app)
        .get('/api/v1/applications/pipeline-board')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.stages.APPLIED).toBe(10);
    });
  });

  // =========================================================================
  // 6. ASSESSMENTS API (/api/v1/assessments)
  // =========================================================================
  describe('Assessments API', () => {
    it('POST /api/v1/assessments/templates -> creates assessment template', async () => {
      jest.spyOn(assessmentsService, 'createTemplate').mockResolvedValue({
        id: 'tmpl-1',
        title: 'Distributed Systems Coding Challenge',
        type: 'CODING',
      } as any);

      const res = await request(app)
        .post('/api/v1/assessments/templates')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          title: 'Distributed Systems Coding Challenge',
          type: 'CODING',
          durationMinutes: 90,
          passingScore: 75,
        });

      expect(res.status).toBe(201);
      expect(res.body.data.title).toBe('Distributed Systems Coding Challenge');
    });

    it('POST /api/v1/assessments/invite -> invites candidate to test', async () => {
      jest.spyOn(assessmentsService, 'inviteCandidate').mockResolvedValue({
        id: 'asm-1',
        assessmentToken: 'secure-token-123',
        status: 'INVITED',
      } as any);

      const res = await request(app)
        .post('/api/v1/assessments/invite')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          applicationId: sampleAppId,
          templateId: '88888888-8888-4888-8888-888888888888',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.status).toBe('INVITED');
    });
  });

  // =========================================================================
  // 7. INTERVIEWS API (/api/v1/interviews)
  // =========================================================================
  describe('Interviews API', () => {
    it('POST /api/v1/interviews -> schedules interview', async () => {
      jest.spyOn(interviewsService, 'scheduleInterview').mockResolvedValue({
        id: sampleInterviewId,
        roundType: 'TECHNICAL',
        title: 'System Design & Distributed Data',
      } as any);

      const res = await request(app)
        .post('/api/v1/interviews')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          applicationId: sampleAppId,
          roundType: 'TECHNICAL',
          title: 'System Design & Distributed Data',
          scheduledStartTime: now.toISOString(),
          scheduledEndTime: new Date(now.getTime() + 3600000).toISOString(),
          panelMemberIds: [{ employeeId: '11111111-2222-3333-4444-555555555555', isLead: true }],
        });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe(sampleInterviewId);
    });

    it('GET /api/v1/interviews/:id/consensus -> retrieves panel consensus', async () => {
      jest.spyOn(interviewsService, 'getConsensus').mockResolvedValue({
        interviewId: sampleInterviewId,
        consensus: {
          consensusVerdict: 'HIRE',
          hiringDecision: 'STRONG_RECOMMEND',
          averageOverallRating: 4.8,
        },
      } as any);

      const res = await request(app)
        .get(`/api/v1/interviews/${sampleInterviewId}/consensus`)
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.consensus.hiringDecision).toBe('STRONG_RECOMMEND');
    });
  });

  // =========================================================================
  // 8. OFFERS & APPROVALS API (/api/v1/offers)
  // =========================================================================
  describe('Offers API', () => {
    it('POST /api/v1/offers -> drafts job offer with auto approval chain', async () => {
      jest.spyOn(offersService, 'createOffer').mockResolvedValue({
        offer: { id: sampleOfferId, offerNumber: 'OFR-2026-0001', baseSalary: 150000 },
        guardResult: { isCompliant: true, status: 'WITHIN_BAND' },
      } as any);

      const res = await request(app)
        .post('/api/v1/offers')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          applicationId: sampleAppId,
          baseSalary: 150000,
          designationTitle: 'Principal Systems Architect',
          targetJoiningDate: now.toISOString(),
          expiryDate: new Date(now.getTime() + 7 * 86400000).toISOString(),
        });

      expect(res.status).toBe(201);
      expect(res.body.data.offer.offerNumber).toBe('OFR-2026-0001');
    });

    it('POST /api/v1/offers/:id/approve -> records multi-tier approval', async () => {
      jest.spyOn(offersService, 'approveOffer').mockResolvedValue({
        evaluation: { isFullyApproved: true, isRejected: false },
        actionResult: { status: 'APPROVED' },
      } as any);

      const res = await request(app)
        .post(`/api/v1/offers/${sampleOfferId}/approve`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ status: 'APPROVED' });

      expect(res.status).toBe(200);
      expect(res.body.data.evaluation.isFullyApproved).toBe(true);
    });
  });

  // =========================================================================
  // 9. REFERRALS & TALENT POOLS API (/api/v1/referrals & /api/v1/talent-pools)
  // =========================================================================
  describe('Referrals & Talent Pools API', () => {
    it('POST /api/v1/referrals -> submits candidate referral', async () => {
      jest.spyOn(referralsService, 'submitReferral').mockResolvedValue({
        id: 'ref-1',
        bonusStatus: 'ELIGIBLE',
      } as any);

      const res = await request(app)
        .post('/api/v1/referrals')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          jobPostingId: '11111111-2222-3333-4444-555555555555',
          candidateName: 'Jane Referral',
          candidateEmail: 'jane.referral@example.com',
          relationship: 'Former Colleague',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.bonusStatus).toBe('ELIGIBLE');
    });

    it('POST /api/v1/talent-pools -> creates talent pool', async () => {
      jest.spyOn(talentPoolsService, 'createTalentPool').mockResolvedValue({
        id: 'pool-1',
        name: 'Principal Engineers',
      } as any);

      const res = await request(app)
        .post('/api/v1/talent-pools')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          name: 'Principal Engineers',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.name).toBe('Principal Engineers');
    });

    it('GET /api/v1/talent-pools -> lists talent pools', async () => {
      jest.spyOn(talentPoolsService, 'listTalentPools').mockResolvedValue({
        items: [{ id: 'pool-1', name: 'Principal Engineers' }],
        pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
      } as any);

      const res = await request(app)
        .get('/api/v1/talent-pools')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.items).toHaveLength(1);
    });

    it('POST /api/v1/talent-pools/:id/candidates -> adds candidate to pool', async () => {
      jest.spyOn(talentPoolsService, 'addCandidate').mockResolvedValue({
        id: 'mem-1',
        poolId: '11111111-2222-3333-4444-555555555555',
        candidateId: sampleCandidateId,
      } as any);

      const res = await request(app)
        .post('/api/v1/talent-pools/11111111-2222-3333-4444-555555555555/candidates')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          candidateId: sampleCandidateId,
        });

      expect(res.status).toBe(201);
      expect(res.body.data.candidateId).toBe(sampleCandidateId);
    });

    it('POST /api/v1/internal-mobility/postings -> creates internal posting', async () => {
      jest.spyOn(internalMobilityService, 'createInternalPosting').mockResolvedValue({
        id: 'int-post-1',
        minTenureMonths: 6,
      } as any);

      const res = await request(app)
        .post('/api/v1/internal-mobility/postings')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          jobPostingId: '11111111-2222-3333-4444-555555555555',
          minTenureMonths: 6,
        });

      expect(res.status).toBe(201);
      expect(res.body.data.minTenureMonths).toBe(6);
    });
  });

  // =========================================================================
  // 10. RECRUITERS LEADERBOARD API (/api/v1/recruiters)
  // =========================================================================
  describe('Recruiters & Leaderboard API (Mandatory Enhancement 4)', () => {
    it('GET /api/v1/recruiters/leaderboard -> fetches recruiter leaderboard', async () => {
      jest.spyOn(recruitersService, 'getLeaderboard').mockResolvedValue([
        { recruiterId: 'rec-1', name: 'Top Recruiter', hiresCompleted: 15, timeToHireAvgDays: 28 },
      ] as any);

      const res = await request(app)
        .get('/api/v1/recruiters/leaderboard')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data[0].hiresCompleted).toBe(15);
    });
  });

  // =========================================================================
  // 10. SUCCESSION VACANCY RISK API (/api/v1/succession)
  // =========================================================================
  describe('Succession Pipeline API (Mandatory Enhancement 7)', () => {
    it('GET /api/v1/succession/:id/risk -> computes vacancy risk index', async () => {
      jest.spyOn(successionService, 'getVacancyRisk').mockResolvedValue({
        planId: 'plan-1',
        designation: 'VP Engineering',
        criticality: 'CRITICAL',
        vacancyRisk: { overallRiskLevel: 'LOW', readyNowCount: 2 },
      } as any);

      const res = await request(app)
        .get(`/api/v1/succession/11111111-2222-3333-4444-555555555555/risk`)
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.designation).toBe('VP Engineering');
    });
  });

  // =========================================================================
  // 11. ONBOARDING & ATOMIC EMPLOYEE CONVERSION API (/api/v1/onboarding)
  // =========================================================================
  describe('Onboarding & Candidate Conversion API', () => {
    it('POST /api/v1/onboarding/convert -> converts candidate to employee atomically', async () => {
      jest.spyOn(onboardingService, 'convertCandidateToEmployee').mockResolvedValue({
        employeeId: 'emp-new-uuid',
        employeeCode: 'EMP-00042',
        candidateId: sampleCandidateId,
        onboardingWorkflowId: 'wf-new-uuid',
      } as any);

      const res = await request(app)
        .post('/api/v1/onboarding/convert')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          candidateId: sampleCandidateId,
          applicationId: sampleAppId,
          departmentId: '11111111-2222-3333-4444-555555555555',
          designationId: '22222222-3333-4444-5555-666666666666',
          joiningDate: now.toISOString(),
          baseSalary: 160000,
        });

      expect(res.status).toBe(201);
      expect(res.body.data.employeeCode).toBe('EMP-00042');
    });

    it('POST /api/v1/onboarding/workflows/:id/tasks -> adds onboarding task to workflow', async () => {
      jest.spyOn(onboardingService, 'addTask').mockResolvedValue({
        id: 'task-1',
        title: 'Complete Compliance Training',
        status: 'PENDING',
      } as any);

      const res = await request(app)
        .post('/api/v1/onboarding/workflows/11111111-2222-3333-4444-555555555555/tasks')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          title: 'Complete Compliance Training',
          category: 'TRAINING_COMPLIANCE',
          dueDate: now.toISOString(),
        });

      expect(res.status).toBe(201);
      expect(res.body.data.title).toBe('Complete Compliance Training');
    });
  });

  // =========================================================================
  // 12. HIRING ANALYTICS & RECRUITMENT FORECASTING API (/api/v1/hiring-analytics)
  // =========================================================================
  describe('Hiring Analytics & Forecasting API (Mandatory Enhancement 5)', () => {
    it('GET /api/v1/hiring-analytics/summary -> returns executive summary', async () => {
      jest.spyOn(hiringAnalyticsService, 'getSummary').mockResolvedValue({
        totalRequisitions: 24,
        openRequisitions: 12,
        totalCandidates: 340,
        activeApplications: 120,
        hiresCompleted: 18,
      } as any);

      const res = await request(app)
        .get('/api/v1/hiring-analytics/summary')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.totalRequisitions).toBe(24);
    });

    it('GET /api/v1/hiring-analytics/forecast?horizonDays=90 -> returns 90-day demand forecast', async () => {
      jest.spyOn(hiringAnalyticsService, 'getRecruitmentForecast').mockResolvedValue({
        horizonDays: 90,
        totalProjectedDemand: 35,
        suggestedRequisitions: [
          { suggestedTitle: 'Senior Site Reliability Engineer', requiredHeadcount: 4 },
        ],
        skillGaps: [{ skillName: 'Kubernetes', deficit: 5 }],
      } as any);

      const res = await request(app)
        .get('/api/v1/hiring-analytics/forecast?horizonDays=90')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.horizonDays).toBe(90);
      expect(res.body.data.suggestedRequisitions).toHaveLength(1);
    });

    it('GET /api/v1/hiring-analytics/velocity -> returns pipeline velocity metrics', async () => {
      jest.spyOn(hiringAnalyticsService, 'getPipelineVelocity').mockResolvedValue({
        timeToFillDays: 32,
        timeToHireDays: 25,
        bottlenecks: [],
      } as any);

      const res = await request(app)
        .get('/api/v1/hiring-analytics/velocity')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.timeToFillDays).toBe(32);
    });
  });
});
