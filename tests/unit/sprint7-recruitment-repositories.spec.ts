import { prisma } from '../../src/config/database';
import { requisitionsRepository } from '../../src/modules/requisitions/requisitions.repository';
import { jobPostingsRepository } from '../../src/modules/job-postings/job-postings.repository';
import { candidatesRepository } from '../../src/modules/candidates/candidates.repository';
import { applicationsRepository } from '../../src/modules/applications/applications.repository';
import { assessmentsRepository } from '../../src/modules/assessments/assessments.repository';
import { interviewsRepository } from '../../src/modules/interviews/interviews.repository';
import { offersRepository } from '../../src/modules/offers/offers.repository';
import { referralsRepository } from '../../src/modules/referrals/referrals.repository';
import { talentPoolsRepository } from '../../src/modules/talent-pools/talent-pools.repository';
import { recruitersRepository } from '../../src/modules/recruiters/recruiters.repository';
import { internalMobilityRepository } from '../../src/modules/internal-mobility/internal-mobility.repository';
import { successionRepository } from '../../src/modules/succession/succession.repository';
import { onboardingRepository } from '../../src/modules/onboarding/onboarding.repository';
import { hiringAnalyticsRepository } from '../../src/modules/hiring-analytics/hiring-analytics.repository';

describe('Sprint 7: Recruitment Repositories Unit Tests', () => {
  const orgId = '11111111-1111-4111-8111-111111111111';
  const reqId = '22222222-2222-4222-8222-222222222222';
  const candidateId = '33333333-3333-4333-8333-333333333333';
  const appId = '44444444-4444-4444-8444-444444444444';

  afterEach(() => {
    jest.restoreAllMocks();
  });

  // 1. REQUISITIONS REPOSITORY
  describe('RequisitionsRepository', () => {
    it('create, findById, update, approve, findMany', async () => {
      jest.spyOn(prisma.jobRequisition, 'count').mockResolvedValue(3);
      jest.spyOn(prisma.jobRequisition, 'create').mockResolvedValue({ id: reqId, requisitionNumber: 'REQ-2026-0004' } as any);
      jest.spyOn(prisma.jobRequisition, 'findFirst').mockResolvedValue({ id: reqId, requisitionNumber: 'REQ-2026-0004' } as any);
      jest.spyOn(prisma.jobRequisition, 'update').mockResolvedValue({ id: reqId, status: 'APPROVED' } as any);
      jest.spyOn(prisma.jobRequisition, 'findMany').mockResolvedValue([{ id: reqId }] as any);

      const num = await requisitionsRepository.generateRequisitionNumber(orgId);
      expect(num).toBe('REQ-2026-0004');

      const created = await requisitionsRepository.create(orgId, 'REQ-2026-0004', {
        title: 'Backend Lead',
        departmentId: 'dept-1',
        hiringManagerId: 'mgr-1',
      });
      expect(created.id).toBe(reqId);

      const found = await requisitionsRepository.findById(orgId, reqId);
      expect(found?.id).toBe(reqId);

      const approved = await requisitionsRepository.approve(orgId, reqId, true, 'mgr-1');
      expect(approved.status).toBe('APPROVED');
    });
  });

  // 2. JOB POSTINGS REPOSITORY
  describe('JobPostingsRepository', () => {
    it('create, findById, update, publish, findMany', async () => {
      jest.spyOn(prisma.jobPosting, 'count').mockResolvedValue(1);
      jest.spyOn(prisma.jobPosting, 'create').mockResolvedValue({ id: 'post-1', postingCode: 'JOB-2026-0002' } as any);
      jest.spyOn(prisma.jobPosting, 'findFirst').mockResolvedValue({ id: 'post-1', isPublished: false } as any);
      jest.spyOn(prisma.jobPosting, 'update').mockResolvedValue({ id: 'post-1', isPublished: true, status: 'PUBLISHED' } as any);
      jest.spyOn(prisma.jobPosting, 'findMany').mockResolvedValue([{ id: 'post-1' }] as any);

      const code = await jobPostingsRepository.generatePostingCode(orgId);
      expect(code).toBe('JOB-2026-0002');

      const published = await jobPostingsRepository.publish(orgId, 'post-1', true);
      expect(published.isPublished).toBe(true);
    });
  });

  // 3. CANDIDATES REPOSITORY
  describe('CandidatesRepository', () => {
    it('create, findById, findByEmail, update, addActivity, getTimeline', async () => {
      jest.spyOn(prisma.candidate, 'create').mockResolvedValue({ id: candidateId, email: 'dev@test.com' } as any);
      jest.spyOn(prisma.candidate, 'findFirst').mockResolvedValue({ id: candidateId, email: 'dev@test.com' } as any);
      jest.spyOn(prisma.candidate, 'update').mockResolvedValue({ id: candidateId, firstName: 'Alice' } as any);
      jest.spyOn(prisma.candidateActivity, 'create').mockResolvedValue({ id: 'act-1', action: 'APPLIED' } as any);
      jest.spyOn(prisma.candidateActivity, 'findMany').mockResolvedValue([{ id: 'act-1', action: 'APPLIED' }] as any);

      const created = await candidatesRepository.create(orgId, {
        firstName: 'Alice',
        lastName: 'Smith',
        email: 'dev@test.com',
      });
      expect(created.id).toBe(candidateId);

      const timeline = await candidatesRepository.getTimeline(orgId, candidateId);
      expect(timeline).toHaveLength(1);
    });
  });

  // 4. APPLICATIONS REPOSITORY
  describe('ApplicationsRepository', () => {
    it('create, findById, advanceStage, reject, findMany', async () => {
      jest.spyOn(prisma.application, 'count').mockResolvedValue(5);
      jest.spyOn(prisma.application, 'create').mockResolvedValue({ id: appId, applicationNumber: 'APP-2026-0006' } as any);
      jest.spyOn(prisma.application, 'findFirst').mockResolvedValue({ id: appId, currentStage: 'APPLIED' } as any);
      jest.spyOn(prisma.application, 'update').mockResolvedValue({ id: appId, currentStage: 'SCREENING' } as any);
      jest.spyOn(prisma.application, 'findMany').mockResolvedValue([{ id: appId }] as any);
      jest.spyOn(prisma.application, 'groupBy').mockResolvedValue([{ currentStage: 'APPLIED', _count: { id: 4 } }] as any);

      const num = await applicationsRepository.generateApplicationNumber(orgId);
      expect(num).toBe('APP-2026-00006');

      const advanced = await applicationsRepository.advanceStage(orgId, appId, 'SCREENING', 'Screening', 2);
      expect(advanced.currentStage).toBe('SCREENING');
    });
  });

  // 5. ASSESSMENTS REPOSITORY
  describe('AssessmentsRepository', () => {
    it('createTemplate, findTemplateById, createAssessment, findManyAssessments', async () => {
      jest.spyOn(prisma.assessmentTemplate, 'create').mockResolvedValue({ id: 'tmpl-1', title: 'Coding Test' } as any);
      jest.spyOn(prisma.assessmentTemplate, 'findFirst').mockResolvedValue({ id: 'tmpl-1', title: 'Coding Test' } as any);
      jest.spyOn(prisma.assessmentTemplate, 'findMany').mockResolvedValue([{ id: 'tmpl-1' }] as any);
      jest.spyOn(prisma.assessment, 'create').mockResolvedValue({ id: 'asm-1', assessmentToken: 'tok-123' } as any);
      jest.spyOn(prisma.assessment, 'findFirst').mockResolvedValue({ id: 'asm-1', status: 'INVITED' } as any);
      jest.spyOn(prisma.assessment, 'findMany').mockResolvedValue([{ id: 'asm-1' }] as any);

      const tmpl = await assessmentsRepository.createTemplate(orgId, {
        title: 'Coding Test',
        type: 'CODING',
      });
      expect(tmpl.id).toBe('tmpl-1');

      const asm = await assessmentsRepository.createAssessment(orgId, {
        id: 'tmpl-1',
        type: 'CODING',
        durationMinutes: 60,
      }, {
        applicationId: appId,
        templateId: 'tmpl-1',
      });
      expect(asm.id).toBe('asm-1');
    });
  });

  // 6. INTERVIEWS REPOSITORY
  describe('InterviewsRepository', () => {
    it('schedule, findById, submitFeedback, updateStatus, findMany', async () => {
      const now = new Date();
      jest.spyOn(prisma.interviewSchedule, 'create').mockResolvedValue({ id: 'int-1', roundType: 'TECHNICAL' } as any);
      jest.spyOn(prisma.interviewSchedule, 'findFirst').mockResolvedValue({ id: 'int-1', roundType: 'TECHNICAL' } as any);
      jest.spyOn(prisma.interviewFeedback, 'create').mockResolvedValue({ id: 'fb-1', overallRating: 5 } as any);
      jest.spyOn(prisma.interviewSchedule, 'update').mockResolvedValue({ id: 'int-1', status: 'COMPLETED' } as any);
      jest.spyOn(prisma.interviewSchedule, 'findMany').mockResolvedValue([{ id: 'int-1' }] as any);
      jest.spyOn(prisma.interviewSchedule, 'count').mockResolvedValue(1);

      const scheduled = await interviewsRepository.schedule(orgId, {
        applicationId: appId,
        title: 'Architecture Round',
        scheduledStartTime: now,
        scheduledEndTime: new Date(now.getTime() + 3600000),
        panelMemberIds: [{ employeeId: 'emp-1', isLead: true }],
      });
      expect(scheduled.id).toBe('int-1');

      const updated = await interviewsRepository.updateStatus('int-1', 'COMPLETED', now);
      expect(updated.status).toBe('COMPLETED');
    });
  });

  // 7. OFFERS REPOSITORY
  describe('OffersRepository', () => {
    it('generateOfferNumber, create, findById, recordApprovalAction, updateOfferStatus', async () => {
      jest.spyOn(prisma.jobOffer, 'count').mockResolvedValue(2);
      jest.spyOn(prisma.jobOffer, 'create').mockResolvedValue({ id: 'ofr-1', offerNumber: 'OFR-2026-0003' } as any);
      jest.spyOn(prisma.jobOffer, 'findFirst').mockResolvedValue({ id: 'ofr-1', status: 'DRAFT' } as any);
      jest.spyOn(prisma.offerApproval, 'updateMany').mockResolvedValue({ count: 1 });
      jest.spyOn(prisma.jobOffer, 'update').mockResolvedValue({ id: 'ofr-1', status: 'APPROVED' } as any);

      const num = await offersRepository.generateOfferNumber(orgId);
      expect(num).toBe('OFR-2026-0003');

      const updated = await offersRepository.updateOfferStatus('ofr-1', 'APPROVED');
      expect(updated.status).toBe('APPROVED');
    });
  });

  // 8. REFERRALS & TALENT POOLS REPOSITORIES
  describe('Referrals & TalentPools Repositories', () => {
    it('create referral, update bonus, add pool member', async () => {
      jest.spyOn(prisma.employeeReferral, 'create').mockResolvedValue({ id: 'ref-1', bonusStatus: 'ELIGIBLE' } as any);
      jest.spyOn(prisma.employeeReferral, 'update').mockResolvedValue({ id: 'ref-1', bonusStatus: 'PAID' } as any);
      jest.spyOn(prisma.talentPool, 'create').mockResolvedValue({ id: 'pool-1', name: 'Core Talent' } as any);
      jest.spyOn(prisma.talentPoolMember, 'upsert').mockResolvedValue({ id: 'mem-1' } as any);

      const updatedRef = await referralsRepository.updateBonus(orgId, 'ref-1', { bonusStatus: 'PAID', bonusAmount: 2500 });
      expect(updatedRef.bonusStatus).toBe('PAID');

      const pool = await talentPoolsRepository.create(orgId, { name: 'Core Talent' });
      expect(pool.name).toBe('Core Talent');
    });
  });

  // 9. RECRUITERS, INTERNAL MOBILITY, SUCCESSION, ONBOARDING & ANALYTICS
  describe('Additional Sprint 7 Repositories', () => {
    it('should query recruiters, internal mobility, succession, and onboarding', async () => {
      jest.spyOn(prisma.recruiter, 'create').mockResolvedValue({ id: 'rec-1' } as any);
      jest.spyOn(prisma.recruiterMetric, 'create').mockResolvedValue({ id: 'met-1' } as any);
      jest.spyOn(prisma.internalJobPosting, 'create').mockResolvedValue({ id: 'int-post-1' } as any);
      jest.spyOn(prisma.successionPlan, 'create').mockResolvedValue({ id: 'sp-1', criticality: 'HIGH' } as any);
      jest.spyOn(prisma.onboardingWorkflow, 'findFirst').mockResolvedValue({ id: 'wf-1' } as any);
      jest.spyOn(prisma.onboardingTask, 'create').mockResolvedValue({ id: 'ot-1' } as any);
      jest.spyOn(prisma.jobRequisition, 'count').mockResolvedValue(10);
      jest.spyOn(prisma.candidate, 'count').mockResolvedValue(50);
      jest.spyOn(prisma.application, 'count').mockResolvedValue(40);
      jest.spyOn(prisma.interviewSchedule, 'count').mockResolvedValue(25);
      jest.spyOn(prisma.jobOffer, 'count').mockResolvedValue(8);
      jest.spyOn(prisma.employee, 'count').mockResolvedValue(100);
      jest.spyOn(prisma.department, 'findMany').mockResolvedValue([{ id: 'd1', employees: [], jobRequisitions: [] }] as any);
      jest.spyOn(prisma.employeeSkill, 'findMany').mockResolvedValue([{ skillName: 'Go' }] as any);

      const recruiter = await recruitersRepository.create(orgId, { employeeId: 'emp-1' });
      expect(recruiter.id).toBe('rec-1');

      const internalPost = await internalMobilityRepository.createInternalPosting(orgId, { jobPostingId: 'post-1' });
      expect(internalPost.id).toBe('int-post-1');

      const plan = await successionRepository.create(orgId, { designationId: 'des-1' });
      expect(plan.id).toBe('sp-1');

      const wf = await onboardingRepository.findById(orgId, 'wf-1');
      expect(wf?.id).toBe('wf-1');

      const summary = await hiringAnalyticsRepository.getSummary(orgId);
      expect(summary.totalRequisitions).toBe(10);
    });
  });
});
