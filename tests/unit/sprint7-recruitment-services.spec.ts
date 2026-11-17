import { applicationsRepository } from '../../src/modules/applications/applications.repository';
import { auditService } from '../../src/modules/audit/audit.service';
import { requisitionsService } from '../../src/modules/requisitions/requisitions.service';
import { candidatesRepository } from '../../src/modules/candidates/candidates.repository';
import { RequisitionsService } from '../../src/modules/requisitions/requisitions.service';
import { JobPostingsService } from '../../src/modules/job-postings/job-postings.service';
import { CandidatesService } from '../../src/modules/candidates/candidates.service';
import { ApplicationsService } from '../../src/modules/applications/applications.service';
import { AssessmentsService } from '../../src/modules/assessments/assessments.service';
import { InterviewsService } from '../../src/modules/interviews/interviews.service';
import { OffersService } from '../../src/modules/offers/offers.service';
import { ReferralsService } from '../../src/modules/referrals/referrals.service';
import { TalentPoolsService } from '../../src/modules/talent-pools/talent-pools.service';
import { RecruitersService } from '../../src/modules/recruiters/recruiters.service';
import { InternalMobilityService } from '../../src/modules/internal-mobility/internal-mobility.service';
import { SuccessionService } from '../../src/modules/succession/succession.service';
import { OnboardingService } from '../../src/modules/onboarding/onboarding.service';
import { HiringAnalyticsService } from '../../src/modules/hiring-analytics/hiring-analytics.service';

describe('Sprint 7: Recruitment & Talent Acquisition Services Unit Tests', () => {
  const orgId = 'org-sprint7-uuid';
  const actorUserId = 'user-sprint7-uuid';
  const reqId = 'req-sprint7-uuid';
  const candidateId = 'cand-sprint7-uuid';
  const applicationId = 'app-sprint7-uuid';

  beforeEach(() => {
    jest.spyOn(auditService, 'record').mockResolvedValue(null);
    jest.spyOn(candidatesRepository, 'addActivity').mockResolvedValue({ id: 'act-mock' } as any);
    jest.spyOn(requisitionsService, 'getRequisitionById').mockResolvedValue({
      id: reqId,
      organizationId: orgId,
      title: 'Senior Distributed Systems Architect',
      status: 'APPROVED',
    } as any);
    jest.spyOn(applicationsRepository, 'findById').mockResolvedValue({
      id: applicationId,
      organizationId: orgId,
      candidate: { id: candidateId },
      requisition: { minSalary: 100000, maxSalary: 160000 },
    } as any);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  // 1. REQUISITIONS SERVICE
  describe('RequisitionsService', () => {
    it('should create and approve a job requisition', async () => {
      const mockRepo: any = {
        generateRequisitionNumber: jest.fn().mockResolvedValue('REQ-2026-0001'),
        create: jest.fn().mockResolvedValue({
          id: reqId,
          organizationId: orgId,
          title: 'Senior Distributed Systems Architect',
          status: 'DRAFT',
          requisitionNumber: 'REQ-2026-0001',
        }),
        findById: jest.fn().mockResolvedValue({
          id: reqId,
          organizationId: orgId,
          status: 'DRAFT',
        }),
        approve: jest.fn().mockResolvedValue({
          id: reqId,
          organizationId: orgId,
          status: 'APPROVED',
        }),
      };

      const service = new RequisitionsService(mockRepo);
      const created = await service.createRequisition(orgId, {
        title: 'Senior Distributed Systems Architect',
        departmentId: 'dept-1',
        hiringManagerId: 'mgr-1',
        headcount: 2,
        employmentType: 'FULL_TIME',
        workplaceType: 'HYBRID',
      }, actorUserId);

      expect(created.id).toBe(reqId);
      expect(mockRepo.create).toHaveBeenCalled();

      const approved = await service.approveRequisition(
        orgId,
        reqId,
        true,
        'approver-emp-1',
        undefined,
        actorUserId
      );
      expect(approved.status).toBe('APPROVED');
    });
  });

  // 2. JOB POSTINGS SERVICE
  describe('JobPostingsService', () => {
    it('should create and publish a job posting', async () => {
      const mockRepo: any = {
        generatePostingCode: jest.fn().mockResolvedValue('JOB-2026-0001'),
        create: jest.fn().mockResolvedValue({
          id: 'post-1',
          postingCode: 'JOB-2026-0001',
          title: 'Staff Backend Engineer',
          status: 'DRAFT',
        }),
        findById: jest.fn().mockResolvedValue({
          id: 'post-1',
          status: 'DRAFT',
        }),
        publish: jest.fn().mockResolvedValue({
          id: 'post-1',
          status: 'PUBLISHED',
          isPublished: true,
        }),
        incrementViews: jest.fn().mockResolvedValue(true),
      };

      const service = new JobPostingsService(mockRepo);
      const post = await service.createJobPosting(orgId, {
        requisitionId: reqId,
        title: 'Staff Backend Engineer',
        description: 'Lead backend architecture',
      }, actorUserId);

      expect(post.postingCode).toBe('JOB-2026-0001');

      const published = await service.publishJobPosting(orgId, 'post-1', true, actorUserId);
      expect(published.isPublished).toBe(true);
    });
  });

  // 3. CANDIDATES SERVICE
  describe('CandidatesService', () => {
    it('should create candidate and fetch activity timeline', async () => {
      const mockRepo: any = {
        findByEmail: jest.fn().mockResolvedValue(null),
        create: jest.fn().mockResolvedValue({
          id: candidateId,
          email: 'jane.engineer@example.com',
          firstName: 'Jane',
          lastName: 'Doe',
        }),
        findById: jest.fn().mockResolvedValue({
          id: candidateId,
          email: 'jane.engineer@example.com',
          firstName: 'Jane',
          lastName: 'Doe',
        }),
        addActivity: jest.fn().mockResolvedValue({ id: 'act-1' }),
        getTimeline: jest.fn().mockResolvedValue([
          { id: 'act-1', action: 'CANDIDATE_CREATED' },
        ]),
        sendMessage: jest.fn().mockResolvedValue({ id: 'msg-1', channel: 'EMAIL' }),
        getMessages: jest.fn().mockResolvedValue([{ id: 'msg-1' }]),
      };

      const service = new CandidatesService(mockRepo);
      const candidate = await service.createCandidate(orgId, {
        firstName: 'Jane',
        lastName: 'Doe',
        email: 'jane.engineer@example.com',
      }, actorUserId);

      expect(candidate.id).toBe(candidateId);

      const timeline = await service.getTimeline(orgId, candidateId);
      expect(timeline).toHaveLength(1);
      expect(timeline[0].action).toBe('CANDIDATE_CREATED');
    });
  });

  // 4. APPLICATIONS SERVICE
  describe('ApplicationsService', () => {
    it('should advance candidate application stage', async () => {
      const mockRepo: any = {
        generateApplicationNumber: jest.fn().mockResolvedValue('APP-2026-0001'),
        findActiveApplication: jest.fn().mockResolvedValue(null),
        create: jest.fn().mockResolvedValue({
          id: applicationId,
          candidateId,
          currentStage: 'APPLIED',
          applicationNumber: 'APP-2026-0001',
        }),
        findById: jest.fn().mockResolvedValue({
          id: applicationId,
          candidateId,
          currentStage: 'APPLIED',
          stages: [{ stageType: 'APPLIED' }],
        }),
        advanceStage: jest.fn().mockResolvedValue({
          id: applicationId,
          candidateId,
          currentStage: 'SCREENING',
          stageIndex: 2,
        }),
        getPipelineCounts: jest.fn().mockResolvedValue({ APPLIED: 5, SCREENING: 2 }),
      };

      const service = new ApplicationsService(mockRepo);
      const advanced = await service.advanceStage(
        orgId,
        applicationId,
        { stageType: 'SCREENING', stageName: 'Technical Recruiter Screen' },
        actorUserId
      );

      expect(advanced.currentStage).toBe('SCREENING');
      expect(mockRepo.advanceStage).toHaveBeenCalled();
    });
  });

  // 5. ASSESSMENTS SERVICE
  describe('AssessmentsService', () => {
    it('should create template, invite candidate, and submit attempt', async () => {
      const mockRepo: any = {
        createTemplate: jest.fn().mockResolvedValue({
          id: 'tmpl-1',
          title: 'Advanced TypeScript & Distributed Systems',
          type: 'TECHNICAL_MCQ',
        }),
        findTemplateById: jest.fn().mockResolvedValue({
          id: 'tmpl-1',
          title: 'Advanced TypeScript',
          type: 'TECHNICAL_MCQ',
          durationMinutes: 60,
          passingScore: 70,
          questions: [
            {
              id: 'q1',
              type: 'MCQ',
              points: 10,
              correctAnswer: 'A',
            },
          ],
        }),
        createAssessment: jest.fn().mockResolvedValue({
          id: 'asm-1',
          application: { candidateId },
          assessmentToken: 'token-abc',
        }),
        findAssessmentById: jest.fn().mockResolvedValue({
          id: 'asm-1',
          status: 'INVITED',
          durationMinutes: 60,
          template: {
            passingScore: 70,
            questions: [{ id: 'q1', type: 'MCQ', points: 10, correctAnswer: 'A' }],
          },
          application: { candidateId },
        }),
        recordAttemptAndResult: jest.fn().mockResolvedValue({
          assessment: { id: 'asm-1', status: 'COMPLETED', score: 10, passed: true },
          result: { id: 'res-1', scoreEarned: 10, passed: true },
        }),
      };

      const service = new AssessmentsService(mockRepo);
      const tmpl = await service.createTemplate(orgId, {
        title: 'Advanced TypeScript',
        type: 'TECHNICAL_MCQ',
      }, actorUserId);

      expect(tmpl.id).toBe('tmpl-1');

      const attempt = await service.submitAttempt(orgId, 'asm-1', {
        answers: { q1: 'A' },
        timeSpentSeconds: 600,
      });

      expect(attempt.result.passed).toBe(true);
    });
  });

  // 6. INTERVIEWS SERVICE
  describe('InterviewsService', () => {
    it('should schedule interview and calculate consensus score', async () => {
      const now = new Date();
      const mockRepo: any = {
        schedule: jest.fn().mockResolvedValue({
          id: 'int-1',
          application: { candidate: { id: candidateId } },
          scheduledStartTime: now,
          scheduledEndTime: new Date(now.getTime() + 3600000),
        }),
        findById: jest.fn().mockResolvedValue({
          id: 'int-1',
          application: { id: applicationId },
          panelMembers: [
            { panelMemberId: 'p1', isLead: true },
          ],
          feedbacks: [
            {
              panelMemberId: 'p1',
              panelMember: { user: { firstName: 'Lead', lastName: 'Interviewer' } },
              recommendation: 'STRONG_HIRE',
              technicalRating: 5,
              communicationRating: 5,
              problemSolvingRating: 5,
              cultureFitRating: 5,
              overallRating: 5,
            },
          ],
        }),
        submitFeedback: jest.fn().mockResolvedValue({ id: 'fb-1', overallRating: 5 }),
        updateStatus: jest.fn().mockResolvedValue({ id: 'int-1', status: 'COMPLETED' }),
      };

      const service = new InterviewsService(mockRepo);
      const scheduled = await service.scheduleInterview(orgId, {
        applicationId,
        roundType: 'TECHNICAL',
        title: 'System Design Interview',
        scheduledStartTime: now.toISOString(),
        scheduledEndTime: new Date(now.getTime() + 3600000).toISOString(),
        panelMemberIds: [{ employeeId: 'p1', isLead: true }],
      }, actorUserId);

      expect(scheduled.id).toBe('int-1');

      const consensus = await service.getConsensus(orgId, 'int-1');
      expect(consensus.consensus.hiringDecision).toBe('STRONG_RECOMMEND');
    });
  });

  // 7. OFFERS SERVICE
  describe('OffersService', () => {
    it('should create offer and process approval workflow', async () => {
      const now = new Date();
      const mockRepo: any = {
        generateOfferNumber: jest.fn().mockResolvedValue('OFR-2026-0001'),
        findByApplicationId: jest.fn().mockResolvedValue(null),
        create: jest.fn().mockResolvedValue({
          id: 'ofr-1',
          offerNumber: 'OFR-2026-0001',
          status: 'DRAFT',
          baseSalary: 140000,
          application: { candidate: { id: candidateId } },
        }),
        findById: jest.fn()
          .mockResolvedValueOnce({
            id: 'ofr-1',
            status: 'PENDING_APPROVAL',
            baseSalary: 140000,
            approvals: [
              {
                id: 'app-step-1',
                approverId: 'approver-1',
                approverRole: 'HIRING_MANAGER',
                approvalOrder: 1,
                status: 'PENDING',
              },
            ],
            application: {
              candidate: { id: candidateId },
              requisition: { minSalary: 100000, maxSalary: 160000 },
            },
          })
          .mockResolvedValue({
            id: 'ofr-1',
            status: 'APPROVED',
            baseSalary: 140000,
            approvals: [
              {
                id: 'app-step-1',
                approverId: 'approver-1',
                approverRole: 'HIRING_MANAGER',
                approvalOrder: 1,
                status: 'APPROVED',
              },
            ],
            application: {
              candidate: { id: candidateId },
              requisition: { minSalary: 100000, maxSalary: 160000 },
            },
          }),
        recordApprovalAction: jest.fn().mockResolvedValue({ id: 'app-step-1', status: 'APPROVED' }),
        updateOfferStatus: jest.fn().mockResolvedValue({ id: 'ofr-1', status: 'APPROVED' }),
        extendOffer: jest.fn().mockResolvedValue({ id: 'ofr-1', status: 'EXTENDED' }),
      };

      const service = new OffersService(mockRepo);
      const offer = await service.createOffer(orgId, {
        applicationId,
        baseSalary: 140000,
        designationTitle: 'Principal Architect',
        targetJoiningDate: now.toISOString(),
        expiryDate: new Date(now.getTime() + 7 * 86400000).toISOString(),
      }, actorUserId);

      expect(offer.offer.offerNumber).toBe('OFR-2026-0001');

      const approved = await service.approveOffer(
        orgId,
        'ofr-1',
        'approver-1',
        { status: 'APPROVED' },
        actorUserId
      );

      expect(approved.evaluation.isFullyApproved).toBe(true);
    });
  });

  // 8. TALENT POOLS & REFERRALS SERVICES
  describe('TalentPools & Referrals Services', () => {
    it('should manage talent pools and employee referrals', async () => {
      const mockPoolRepo: any = {
        findByName: jest.fn().mockResolvedValue(null),
        create: jest.fn().mockResolvedValue({ id: 'pool-1', name: 'Elite Systems Architects' }),
        findById: jest.fn().mockResolvedValue({ id: 'pool-1', name: 'Elite Systems Architects' }),
        addMember: jest.fn().mockResolvedValue({ id: 'mem-1', poolId: 'pool-1', candidateId }),
        removeMember: jest.fn().mockResolvedValue(true),
      };

      const poolService = new TalentPoolsService(mockPoolRepo);
      const pool = await poolService.createTalentPool(orgId, {
        name: 'Elite Systems Architects',
      }, actorUserId);

      expect(pool.name).toBe('Elite Systems Architects');

      const mockReferralRepo: any = {
        create: jest.fn().mockResolvedValue({ id: 'ref-1', bonusStatus: 'ELIGIBLE' }),
        findById: jest.fn().mockResolvedValue({ id: 'ref-1', bonusStatus: 'ELIGIBLE' }),
        updateBonus: jest.fn().mockResolvedValue({ id: 'ref-1', bonusStatus: 'PAID' }),
      };

      const refService = new ReferralsService(mockReferralRepo);
      const updatedBonus = await refService.updateReferralBonus(
        orgId,
        'ref-1',
        { bonusStatus: 'PAID', bonusAmount: 5000 },
        actorUserId
      );

      expect(updatedBonus.bonusStatus).toBe('PAID');
    });
  });

  // 9. RECRUITERS SERVICE
  describe('RecruitersService', () => {
    it('should register recruiter and record performance metrics', async () => {
      const mockRepo: any = {
        findByEmployeeId: jest.fn().mockResolvedValue(null),
        create: jest.fn().mockResolvedValue({ id: 'rec-1', employeeId: 'emp-1' }),
        findById: jest.fn().mockResolvedValue({ id: 'rec-1', employeeId: 'emp-1' }),
        recordMetrics: jest.fn().mockResolvedValue({ id: 'met-1', positionsManaged: 8, hiresCompleted: 5 }),
        getLeaderboard: jest.fn().mockResolvedValue([{ recruiterId: 'rec-1', hires: 5 }]),
      };

      const service = new RecruitersService(mockRepo);
      const recruiter = await service.createRecruiter(orgId, { employeeId: 'emp-1' }, actorUserId);
      expect(recruiter.id).toBe('rec-1');

      const leaderboard = await service.getLeaderboard(orgId);
      expect(leaderboard).toHaveLength(1);
    });
  });

  // 10. INTERNAL MOBILITY SERVICE
  describe('InternalMobilityService', () => {
    it('should manage internal job postings and career moves', async () => {
      const mockRepo: any = {
        createInternalPosting: jest.fn().mockResolvedValue({ id: 'int-post-1', minTenureMonths: 6 }),
        listInternalPostings: jest.fn().mockResolvedValue([{ id: 'int-post-1' }]),
        recordCareerMove: jest.fn().mockResolvedValue({ id: 'move-1', moveType: 'PROMOTION' }),
        listCareerMoves: jest.fn().mockResolvedValue([{ id: 'move-1' }]),
      };

      const service = new InternalMobilityService(mockRepo);
      const posting = await service.createInternalPosting(orgId, {
        jobPostingId: 'post-1',
        minTenureMonths: 6,
      }, actorUserId);

      expect(posting.id).toBe('int-post-1');

      const move = await service.recordCareerMove(orgId, {
        employeeId: 'emp-1',
        moveType: 'PROMOTION',
        toDepartmentId: 'dept-1',
        toDesignationId: 'desig-1',
        effectiveDate: new Date().toISOString(),
      }, actorUserId);

      expect(move.moveType).toBe('PROMOTION');
    });
  });

  // 11. SUCCESSION SERVICE
  describe('SuccessionService', () => {
    it('should manage succession plans and evaluate successor readiness', async () => {
      const mockRepo: any = {
        findByDesignation: jest.fn().mockResolvedValue(null),
        create: jest.fn().mockResolvedValue({ id: 'plan-1', criticality: 'CRITICAL' }),
        findById: jest.fn().mockResolvedValue({
          id: 'plan-1',
          criticality: 'CRITICAL',
          riskOfVacancy: 'HIGH',
          designation: { title: 'CTO' },
          candidates: [],
        }),
      };

      const service = new SuccessionService(mockRepo);
      const plan = await service.createPlan(orgId, {
        designationId: 'desig-1',
        criticality: 'CRITICAL',
        riskOfVacancy: 'HIGH',
      }, actorUserId);

      expect(plan.id).toBe('plan-1');

      const vacancyRisk = await service.getVacancyRisk(orgId, 'plan-1');
      expect(vacancyRisk.designation).toBe('CTO');
    });
  });

  // 12. ONBOARDING SERVICE
  describe('OnboardingService', () => {
    it('should manage onboarding workflows and task verification', async () => {
      const mockRepo: any = {
        findById: jest.fn().mockResolvedValue({ id: 'wf-1', tasks: [] }),
        addTask: jest.fn().mockResolvedValue({ id: 'task-1', title: 'Complete Background Check' }),
        updateTask: jest.fn().mockResolvedValue({ id: 'task-1', status: 'COMPLETED' }),
        verifyTask: jest.fn().mockResolvedValue({ id: 'task-1', status: 'COMPLETED' }),
        recalculateWorkflowProgress: jest.fn().mockResolvedValue(50),
      };

      const service = new OnboardingService(mockRepo);
      const task = await service.addTask(orgId, 'wf-1', {
        title: 'Complete Background Check',
        category: 'TRAINING_COMPLIANCE',
        dueDate: new Date().toISOString(),
      }, actorUserId);

      expect(task.title).toBe('Complete Background Check');

      const verified = await service.verifyTask(
        orgId,
        'wf-1',
        'task-1',
        { verified: true },
        'verifier-1',
        actorUserId
      );

      expect(verified.task.status).toBe('COMPLETED');
    });
  });

  // 13. HIRING ANALYTICS & FORECASTING
  describe('HiringAnalyticsService', () => {
    it('should calculate recruitment forecast across horizons', async () => {
      const mockRepo: any = {
        getSummary: jest.fn().mockResolvedValue({
          openRequisitions: 12,
          totalRequisitions: 20,
          totalCandidates: 140,
          activeApplications: 85,
        }),
        getForecastData: jest.fn().mockResolvedValue({
          totalEmployees: 150,
          departments: [
            {
              id: 'dept-eng',
              name: 'Engineering',
              employees: [1, 2, 3],
              jobRequisitions: [{ headcount: 5, applications: [1, 2] }],
            },
          ],
          employeeSkills: [
            { skillName: 'TypeScript' },
            { skillName: 'TypeScript' },
          ],
        }),
      };

      const service = new HiringAnalyticsService(mockRepo);
      const summary = await service.getSummary(orgId);
      expect(summary.openRequisitions).toBe(12);

      const forecast = await service.getRecruitmentForecast(orgId, 90);
      expect(forecast.horizonDays).toBe(90);
      expect(forecast.totalProjectedDemand).toBeGreaterThanOrEqual(0);
    });
  });
});
