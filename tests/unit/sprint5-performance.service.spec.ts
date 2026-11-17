import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../../src/core/exceptions/app-error';
import { FeaturesService } from '../../src/modules/features/features.service';
import { GoalsService } from '../../src/modules/goals/goals.service';
import { GoalsRepository } from '../../src/modules/goals/goals.repository';
import { OkrsService } from '../../src/modules/okrs/okrs.service';
import { OkrsRepository } from '../../src/modules/okrs/okrs.repository';
import { KpisService } from '../../src/modules/kpis/kpis.service';
import { KpisRepository } from '../../src/modules/kpis/kpis.repository';
import { ReviewsService } from '../../src/modules/reviews/reviews.service';
import { ReviewsRepository } from '../../src/modules/reviews/reviews.repository';
import { FeedbackService } from '../../src/modules/feedback/feedback.service';
import { FeedbackRepository } from '../../src/modules/feedback/feedback.repository';
import { TalentService } from '../../src/modules/talent/talent.service';
import { TalentRepository } from '../../src/modules/talent/talent.repository';
import { PerformanceService } from '../../src/modules/performance/performance.service';
import { PerformanceRepository } from '../../src/modules/performance/performance.repository';

describe('Sprint 5: Performance Management & Workforce Intelligence Unit Tests', () => {
  const orgId = '22222222-2222-4222-8222-222222222222';
  const employeeId = '55555555-5555-4555-8555-555555555555';
  const managerId = '66666666-6666-4666-8666-666666666666';
  const now = new Date();

  let mockFeatures: jest.Mocked<FeaturesService>;

  beforeEach(() => {
    mockFeatures = {
      assertFeatureEnabled: jest.fn().mockResolvedValue(undefined),
      isFeatureEnabled: jest.fn().mockResolvedValue(true),
    } as unknown as jest.Mocked<FeaturesService>;
  });

  // ==========================================
  // MODULE 1: GOALS SERVICE
  // ==========================================
  describe('GoalsService', () => {
    let mockRepo: jest.Mocked<GoalsRepository>;
    let service: GoalsService;

    const sampleGoal = {
      id: 'goal-01',
      organizationId: orgId,
      employeeId,
      departmentId: null,
      teamId: null,
      title: 'Complete Cloud Migration',
      description: 'Migrate legacy microservices to Kubernetes',
      goalType: 'INDIVIDUAL',
      targetValue: 100,
      currentValue: 50,
      progressPercentage: 50,
      status: 'ON_TRACK',
      startDate: new Date('2026-01-01'),
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days away
      createdAt: now,
      updatedAt: now,
      employee: {
        id: employeeId,
        employeeCode: 'EMP-000001',
        user: { firstName: 'Alice', lastName: 'Smith' },
      },
      department: null,
      team: null,
      updates: [],
    };

    beforeEach(() => {
      mockRepo = {
        create: jest.fn(),
        findById: jest.fn(),
        findMany: jest.fn(),
        update: jest.fn(),
        addProgressUpdate: jest.fn(),
      } as unknown as jest.Mocked<GoalsRepository>;

      service = new GoalsService(mockRepo, mockFeatures);
    });

    it('should throw ForbiddenError when feature flag is disabled', async () => {
      mockFeatures.assertFeatureEnabled.mockRejectedValueOnce(
        new ForbiddenError('Performance module is disabled')
      );

      await expect(
        service.createGoal(orgId, {
          employeeId,
          title: 'Goal 1',
          targetValue: 100,
          startDate: '2026-01-01',
          dueDate: '2026-12-31',
        })
      ).rejects.toThrow(ForbiddenError);
    });

    it('should create goal and calculate initial progress percentage', async () => {
      mockRepo.create.mockResolvedValueOnce(sampleGoal as any);

      const result = await service.createGoal(orgId, {
        employeeId,
        title: 'Complete Cloud Migration',
        targetValue: 100,
        currentValue: 50,
        startDate: '2026-01-01',
        dueDate: '2026-12-31',
      });

      expect(result.id).toBe('goal-01');
      expect(result.progressPercentage).toBe(50);
      expect(mockRepo.create).toHaveBeenCalledWith(
        orgId,
        expect.objectContaining({
          progressPercentage: 50,
          status: 'ON_TRACK',
        })
      );
    });

    it('should calculate progress percentage accurately on updateGoalProgress and mark COMPLETED at 100%', async () => {
      mockRepo.findById.mockResolvedValueOnce(sampleGoal as any);
      const completedGoal = {
        ...sampleGoal,
        currentValue: 100,
        progressPercentage: 100,
        status: 'COMPLETED',
      };
      mockRepo.update.mockResolvedValueOnce(completedGoal as any);
      mockRepo.addProgressUpdate.mockResolvedValueOnce({} as any);

      const result = await service.updateGoalProgress(orgId, 'goal-01', {
        currentValue: 100,
        comment: 'All microservices migrated',
      });

      expect(result.progressPercentage).toBe(100);
      expect(result.status).toBe('COMPLETED');
      expect(mockRepo.addProgressUpdate).toHaveBeenCalledWith(
        orgId,
        'goal-01',
        employeeId,
        'All microservices migrated',
        100
      );
    });

    it('should mark goal AT_RISK if due within 7 days and progress < 50%', async () => {
      const nearDueGoal = {
        ...sampleGoal,
        dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days away
        currentValue: 20,
        targetValue: 100,
        progressPercentage: 20,
      };
      mockRepo.findById.mockResolvedValueOnce(nearDueGoal as any);
      mockRepo.update.mockResolvedValueOnce({
        ...nearDueGoal,
        status: 'AT_RISK',
      } as any);
      mockRepo.addProgressUpdate.mockResolvedValueOnce({} as any);

      const result = await service.updateGoalProgress(orgId, 'goal-01', {
        currentValue: 20,
        comment: 'Facing blockers',
      });

      expect(result.status).toBe('AT_RISK');
    });

    it('should throw NotFoundError when updating non-existent goal', async () => {
      mockRepo.findById.mockResolvedValueOnce(null);

      await expect(
        service.updateGoalProgress(orgId, 'missing-goal', {
          currentValue: 50,
          comment: 'test',
        })
      ).rejects.toThrow(NotFoundError);
    });
  });

  // ==========================================
  // MODULE 2: OKRS SERVICE
  // ==========================================
  describe('OkrsService', () => {
    let mockRepo: jest.Mocked<OkrsRepository>;
    let service: OkrsService;

    const sampleObjective = {
      id: 'obj-01',
      organizationId: orgId,
      employeeId,
      title: 'Accelerate Platform Performance',
      description: 'Optimizing high-throughput services',
      quarter: 'Q1',
      year: 2026,
      status: 'ACTIVE',
      createdAt: now,
      updatedAt: now,
      employee: {
        employeeCode: 'EMP-000001',
        user: { firstName: 'Alice', lastName: 'Smith' },
      },
      keyResults: [
        {
          id: 'kr-01',
          objectiveId: 'obj-01',
          title: 'Achieve 99.99% uptime',
          targetValue: 100,
          currentValue: 50,
          progressPercentage: 50,
          status: 'ACTIVE',
          createdAt: now,
          updatedAt: now,
        },
      ],
    };

    beforeEach(() => {
      mockRepo = {
        createObjective: jest.fn(),
        findObjectiveById: jest.fn(),
        findObjectives: jest.fn(),
        addKeyResult: jest.fn(),
        findKeyResultById: jest.fn(),
        updateKeyResult: jest.fn(),
        updateObjectiveStatus: jest.fn(),
      } as unknown as jest.Mocked<OkrsRepository>;

      service = new OkrsService(mockRepo, mockFeatures);
    });

    it('should create an objective and map progress from key results', async () => {
      mockRepo.createObjective.mockResolvedValueOnce(sampleObjective as any);

      const result = await service.createObjective(orgId, {
        employeeId,
        title: 'Accelerate Platform Performance',
        quarter: 1,
        year: 2026,
      });

      expect(result.id).toBe('obj-01');
      expect(result.progressPercentage).toBe(50);
    });

    it('should add key result to objective', async () => {
      mockRepo.findObjectiveById.mockResolvedValueOnce(sampleObjective as any);
      mockRepo.addKeyResult.mockResolvedValueOnce({
        id: 'kr-02',
        objectiveId: 'obj-01',
        title: 'Reduce latency to 50ms',
        targetValue: 100,
        currentValue: 25,
        progressPercentage: 25,
        status: 'ACTIVE',
        createdAt: now,
        updatedAt: now,
      } as any);

      const kr = await service.addKeyResult(orgId, 'obj-01', {
        title: 'Reduce latency to 50ms',
        targetValue: 100,
        currentValue: 25,
      });

      expect(kr.id).toBe('kr-02');
      expect(kr.progressPercentage).toBe(25);
    });

    it('should update key result progress and automatically complete objective when all KRs reach 100%', async () => {
      mockRepo.findKeyResultById.mockResolvedValueOnce(sampleObjective.keyResults[0] as any);
      mockRepo.updateKeyResult.mockResolvedValueOnce({
        ...sampleObjective.keyResults[0],
        currentValue: 100,
        progressPercentage: 100,
        status: 'COMPLETED',
      } as any);

      mockRepo.findObjectiveById.mockResolvedValueOnce({
        ...sampleObjective,
        keyResults: [
          {
            id: 'kr-01',
            targetValue: 100,
            currentValue: 100,
            progressPercentage: 100,
            status: 'COMPLETED',
          },
        ],
      } as any);
      mockRepo.updateObjectiveStatus.mockResolvedValueOnce({} as any);

      const result = await service.updateKeyResult(orgId, 'kr-01', {
        currentValue: 100,
      });

      expect(result.progressPercentage).toBe(100);
      expect(result.status).toBe('COMPLETED');
      expect(mockRepo.updateObjectiveStatus).toHaveBeenCalledWith(orgId, 'obj-01', 'COMPLETED');
    });
  });

  // ==========================================
  // MODULE 3: KPIS SERVICE
  // ==========================================
  describe('KpisService', () => {
    let mockRepo: jest.Mocked<KpisRepository>;
    let service: KpisService;

    const sampleTemplate = {
      id: 'kpi-tpl-01',
      organizationId: orgId,
      name: 'System Availability',
      description: 'Infrastructure uptime',
      category: 'ENGINEERING',
      unit: 'PERCENTAGE',
      weight: 30,
      createdAt: now,
      updatedAt: now,
    };

    const sampleEmployeeKpi = {
      id: 'emp-kpi-01',
      organizationId: orgId,
      employeeId,
      kpiTemplateId: 'kpi-tpl-01',
      targetValue: 100,
      actualValue: 95,
      achievementPercentage: 95,
      weight: 30,
      createdAt: now,
      updatedAt: now,
      employee: {
        employeeCode: 'EMP-000001',
        user: { firstName: 'Alice', lastName: 'Smith' },
      },
      kpiTemplate: sampleTemplate,
    };

    beforeEach(() => {
      mockRepo = {
        createTemplate: jest.fn(),
        findTemplates: jest.fn(),
        findTemplateById: jest.fn(),
        assignEmployeeKpi: jest.fn(),
        findEmployeeKpis: jest.fn(),
        findEmployeeKpiById: jest.fn(),
        updateEmployeeKpi: jest.fn(),
      } as unknown as jest.Mocked<KpisRepository>;

      service = new KpisService(mockRepo, mockFeatures);
    });

    it('should create KPI template', async () => {
      mockRepo.createTemplate.mockResolvedValueOnce(sampleTemplate as any);

      const tpl = await service.createTemplate(orgId, {
        name: 'System Availability',
        unit: 'PERCENTAGE',
        weight: 30,
      });

      expect(tpl.id).toBe('kpi-tpl-01');
      expect(tpl.weight).toBe(30);
    });

    it('should assign KPI to employee and calculate achievement percentage', async () => {
      mockRepo.findTemplateById.mockResolvedValueOnce(sampleTemplate as any);
      mockRepo.assignEmployeeKpi.mockResolvedValueOnce(sampleEmployeeKpi as any);

      const assigned = await service.assignEmployeeKpi(orgId, {
        employeeId,
        kpiTemplateId: 'kpi-tpl-01',
        targetValue: 100,
        actualValue: 95,
      });

      expect(assigned.achievementPercentage).toBe(95);
      expect(assigned.weight).toBe(30);
    });

    it('should calculate weighted overall KPI score for employee', async () => {
      const kpis = [
        { ...sampleEmployeeKpi, weight: 60, achievementPercentage: 100 },
        { ...sampleEmployeeKpi, id: 'emp-kpi-02', weight: 40, achievementPercentage: 80 },
      ];
      mockRepo.findEmployeeKpis.mockResolvedValueOnce(kpis as any);

      const summary = await service.getEmployeeKpis(orgId, employeeId);
      // Weighted avg: (60*100 + 40*80) / (60 + 40) = (6000 + 3200) / 100 = 92
      expect(summary.overallKpiScore).toBe(92);
      expect(summary.totalKpis).toBe(2);
    });

    it('should return 0 overall score when employee has no KPIs', async () => {
      mockRepo.findEmployeeKpis.mockResolvedValueOnce([]);

      const summary = await service.getEmployeeKpis(orgId, employeeId);
      expect(summary.overallKpiScore).toBe(0);
      expect(summary.totalKpis).toBe(0);
    });
  });

  // ==========================================
  // MODULE 4: REVIEWS SERVICE
  // ==========================================
  describe('ReviewsService', () => {
    let mockRepo: jest.Mocked<ReviewsRepository>;
    let service: ReviewsService;

    const sampleCycle = {
      id: 'cycle-01',
      organizationId: orgId,
      name: 'Annual Review 2026',
      reviewType: 'ANNUAL',
      startDate: new Date('2026-01-01'),
      endDate: new Date('2026-12-31'),
      status: 'PENDING',
      createdAt: now,
      updatedAt: now,
      _count: { reviews: 0 },
      reviews: [],
    };

    const sampleReview = {
      id: 'rev-01',
      organizationId: orgId,
      reviewCycleId: 'cycle-01',
      employeeId,
      managerId,
      overallRating: null,
      status: 'PENDING',
      createdAt: now,
      updatedAt: now,
      employee: {
        employeeCode: 'EMP-000001',
        user: { firstName: 'Alice', lastName: 'Smith' },
      },
      manager: {
        employeeCode: 'EMP-000002',
        user: { firstName: 'Bob', lastName: 'Manager' },
      },
      reviewCycle: sampleCycle,
      selfAssessment: null,
      managerReview: null,
    };

    beforeEach(() => {
      mockRepo = {
        createCycle: jest.fn(),
        findCycles: jest.fn(),
        findCycleById: jest.fn(),
        updateCycleStatus: jest.fn(),
        getActiveEmployeesWithManagers: jest.fn(),
        createPerformanceReviewsBatch: jest.fn(),
        findReviewById: jest.fn(),
        createSelfAssessment: jest.fn(),
        createManagerReview: jest.fn(),
        updateReviewStatusAndRating: jest.fn(),
      } as unknown as jest.Mocked<ReviewsRepository>;

      service = new ReviewsService(mockRepo, mockFeatures);
    });

    it('should create review cycle', async () => {
      mockRepo.createCycle.mockResolvedValueOnce(sampleCycle as any);

      const cycle = await service.createCycle(orgId, {
        name: 'Annual Review 2026',
        reviewType: 'ANNUAL',
        startDate: '2026-01-01',
        endDate: '2026-12-31',
      });

      expect(cycle.id).toBe('cycle-01');
      expect(cycle.name).toBe('Annual Review 2026');
    });

    it('should start cycle and batch-generate appraisals for active employees', async () => {
      mockRepo.findCycleById.mockResolvedValueOnce(sampleCycle as any);
      mockRepo.updateCycleStatus.mockResolvedValueOnce({
        ...sampleCycle,
        status: 'ACTIVE',
      } as any);
      mockRepo.getActiveEmployeesWithManagers.mockResolvedValueOnce([
        { id: employeeId, managerId },
      ] as any);
      mockRepo.createPerformanceReviewsBatch.mockResolvedValueOnce(undefined);

      const result = await service.startCycle(orgId, 'cycle-01');
      expect(result.status).toBe('ACTIVE');
      expect(mockRepo.createPerformanceReviewsBatch).toHaveBeenCalledWith([
        expect.objectContaining({
          organizationId: orgId,
          reviewCycleId: 'cycle-01',
          employeeId,
          managerId,
          status: 'PENDING',
        }),
      ]);
    });

    it('should throw ConflictError if trying to start closed cycle', async () => {
      mockRepo.findCycleById.mockResolvedValueOnce({
        ...sampleCycle,
        status: 'CLOSED',
      } as any);

      await expect(service.startCycle(orgId, 'cycle-01')).rejects.toThrow(ConflictError);
    });

    it('should submit self assessment and update review status to IN_PROGRESS', async () => {
      mockRepo.findReviewById
        .mockResolvedValueOnce(sampleReview as any)
        .mockResolvedValueOnce({
          ...sampleReview,
          status: 'IN_PROGRESS',
          selfAssessment: {
            id: 'sa-01',
            reviewId: 'rev-01',
            employeeId,
            achievements: 'High delivery velocity',
            challenges: 'Complex integrations',
            learning: 'Kubernetes operators',
            improvements: 'Test coverage',
            futureGoals: 'Lead architectural initiative',
            submittedAt: now,
          },
        } as any);
      mockRepo.createSelfAssessment.mockResolvedValueOnce({} as any);
      mockRepo.updateReviewStatusAndRating.mockResolvedValueOnce({} as any);

      const result = await service.submitSelfAssessment(orgId, 'rev-01', {
        achievements: 'High delivery velocity',
        challenges: 'Complex integrations',
        learning: 'Kubernetes operators',
        improvements: 'Test coverage',
        futureGoals: 'Lead architectural initiative',
      });

      expect(result.selfAssessment).not.toBeNull();
      expect(result.status).toBe('IN_PROGRESS');
      expect(mockRepo.createSelfAssessment).toHaveBeenCalledWith(
        orgId,
        'rev-01',
        employeeId,
        expect.objectContaining({ achievements: 'High delivery velocity' })
      );
    });

    it('should submit manager review and mark review COMPLETED with overall rating', async () => {
      mockRepo.findReviewById
        .mockResolvedValueOnce(sampleReview as any)
        .mockResolvedValueOnce({
          ...sampleReview,
          overallRating: 4.5,
          status: 'COMPLETED',
          managerReview: {
            id: 'mr-01',
            reviewId: 'rev-01',
            managerId,
            rating: 4.5,
            strengths: 'Deep domain expertise',
            weaknesses: 'Delegation',
            recommendations: 'Promote to Lead',
            promotionRecommended: true,
            submittedAt: now,
          },
        } as any);
      mockRepo.createManagerReview.mockResolvedValueOnce({} as any);
      mockRepo.updateReviewStatusAndRating.mockResolvedValueOnce({} as any);

      const result = await service.submitManagerReview(orgId, 'rev-01', {
        rating: 4.5,
        strengths: 'Deep domain expertise',
        weaknesses: 'Delegation',
        recommendations: 'Promote to Lead',
        promotionRecommended: true,
      });

      expect(result.overallRating).toBe(4.5);
      expect(result.status).toBe('COMPLETED');
      expect(mockRepo.updateReviewStatusAndRating).toHaveBeenCalledWith(
        orgId,
        'rev-01',
        'COMPLETED',
        4.5
      );
    });
  });

  // ==========================================
  // MODULE 5: FEEDBACK SERVICE (360 DEGREE)
  // ==========================================
  describe('FeedbackService', () => {
    let mockRepo: jest.Mocked<FeedbackRepository>;
    let service: FeedbackService;

    const sampleRequest = {
      id: 'fbreq-01',
      organizationId: orgId,
      reviewId: 'rev-01',
      employeeId,
      reviewerId: managerId,
      feedbackType: 'PEER',
      anonymous: true,
      status: 'REQUESTED',
      createdAt: now,
      reviewer: {
        user: { firstName: 'Bob', lastName: 'Manager' },
      },
      response: null,
    };

    beforeEach(() => {
      mockRepo = {
        createRequest: jest.fn(),
        findRequestById: jest.fn(),
        createResponse: jest.fn(),
        findFeedbackByEmployeeId: jest.fn(),
      } as unknown as jest.Mocked<FeedbackRepository>;

      service = new FeedbackService(mockRepo, mockFeatures);
    });

    it('should create feedback request', async () => {
      mockRepo.createRequest.mockResolvedValueOnce(sampleRequest as any);

      const result = await service.requestFeedback(orgId, {
        reviewId: 'rev-01',
        employeeId,
        reviewerId: managerId,
        feedbackType: 'PEER',
        anonymous: true,
      });

      expect(result.id).toBe('fbreq-01');
      expect(result.anonymous).toBe(true);
    });

    it('should submit feedback response and prevent double submissions', async () => {
      mockRepo.findRequestById.mockResolvedValueOnce(sampleRequest as any);
      mockRepo.createResponse.mockResolvedValueOnce({
        id: 'fbresp-01',
        rating: 4.8,
        submittedAt: now,
      } as any);

      const resp = await service.submitFeedback(orgId, {
        feedbackRequestId: 'fbreq-01',
        rating: 4.8,
        comments: 'Outstanding collaboration',
      });

      expect(resp.rating).toBe(4.8);

      // Verify double submission rejection
      mockRepo.findRequestById.mockResolvedValueOnce({
        ...sampleRequest,
        response: { id: 'fbresp-01' },
      } as any);

      await expect(
        service.submitFeedback(orgId, {
          feedbackRequestId: 'fbreq-01',
          rating: 5.0,
          comments: 'duplicate',
        })
      ).rejects.toThrow(ConflictError);
    });

    it('should mask anonymous reviewer identity when retrieving employee feedback summary', async () => {
      const mockRequests = [
        {
          ...sampleRequest,
          anonymous: true,
          response: {
            id: 'resp-01',
            rating: 4.0,
            comments: 'Good teammate',
            submittedAt: now,
          },
        },
        {
          ...sampleRequest,
          id: 'fbreq-02',
          anonymous: false,
          response: {
            id: 'resp-02',
            rating: 5.0,
            comments: 'Excellent architect',
            submittedAt: now,
          },
        },
      ];
      mockRepo.findFeedbackByEmployeeId.mockResolvedValueOnce(mockRequests as any);

      const summary = await service.getEmployeeFeedback(orgId, employeeId);
      expect(summary.totalFeedbacks).toBe(2);
      expect(summary.averageRating).toBe(4.5);
      expect(summary.feedbacks[0].reviewerName).toBe('Anonymous Reviewer');
      expect(summary.feedbacks[0].reviewerId).toBeNull();
      expect(summary.feedbacks[1].reviewerName).toBe('Bob Manager');
    });
  });

  // ==========================================
  // MODULE 6: TALENT SERVICE & 9-BOX MATRIX
  // ==========================================
  describe('TalentService', () => {
    let mockRepo: jest.Mocked<TalentRepository>;
    let service: TalentService;

    const sampleProfile = {
      id: 'tp-01',
      organizationId: orgId,
      employeeId,
      performanceScore: 88,
      potentialScore: 92,
      talentCategory: 'FUTURE_LEADER',
      attritionRisk: 'LOW',
      promotionReadiness: 'READY_NOW',
      createdAt: now,
      updatedAt: now,
      employee: {
        employeeCode: 'EMP-000001',
        user: { firstName: 'Alice', lastName: 'Smith' },
        department: { name: 'Engineering' },
        designation: { title: 'Staff Engineer' },
      },
    };

    beforeEach(() => {
      mockRepo = {
        findProfileByEmployeeId: jest.fn(),
        upsertProfile: jest.fn(),
        findAllProfiles: jest.fn(),
        getEmployeeIntelligenceData: jest.fn(),
      } as unknown as jest.Mocked<TalentRepository>;

      service = new TalentService(mockRepo, mockFeatures);
    });

    it('should calculate all 9 categories of the 9-Box Grid accurately', () => {
      // High Perf (>80)
      expect(service.calculateTalentCategory(85, 85)).toBe('FUTURE_LEADER');
      expect(service.calculateTalentCategory(85, 75)).toBe('CORE_PERFORMER');
      expect(service.calculateTalentCategory(85, 50)).toBe('TRUSTED_EXPERT');

      // Medium Perf (65-80)
      expect(service.calculateTalentCategory(75, 85)).toBe('HIGH_POTENTIAL');
      expect(service.calculateTalentCategory(75, 75)).toBe('EMERGING_TALENT');
      expect(service.calculateTalentCategory(75, 50)).toBe('INCONSISTENT_PERFORMER');

      // Low Perf (<65)
      expect(service.calculateTalentCategory(50, 85)).toBe('AT_RISK_TALENT');
      expect(service.calculateTalentCategory(50, 75)).toBe('LOW_POTENTIAL');
      expect(service.calculateTalentCategory(50, 50)).toBe('LOW_PERFORMER');
    });

    it('should calculate promotion readiness score and tier accurately', () => {
      // Ready now: high score >= 85
      const readyNow = service.calculatePromotionReadiness(90, 90, 90, 95, 90);
      expect(readyNow.readiness).toBe('READY_NOW');
      expect(readyNow.score).toBeGreaterThanOrEqual(85);

      // Ready in 6 months: score between 75 and 84
      const ready6m = service.calculatePromotionReadiness(75, 75, 75, 80, 75);
      expect(ready6m.readiness).toBe('READY_IN_6_MONTHS');

      // Ready in 12 months: score between 65 and 74
      const ready12m = service.calculatePromotionReadiness(68, 65, 70, 70, 60);
      expect(ready12m.readiness).toBe('READY_IN_12_MONTHS');

      // Not ready: score < 65
      const notReady = service.calculatePromotionReadiness(40, 40, 50, 60, 40);
      expect(notReady.readiness).toBe('NOT_READY');
    });

    it('should return 9-box grid summary and category matrix', async () => {
      mockRepo.findAllProfiles.mockResolvedValueOnce([sampleProfile] as any);

      const gridResponse = await service.getNineBoxGrid(orgId);
      expect(gridResponse.summary.FUTURE_LEADER).toBe(1);
      expect(gridResponse.summary.LOW_PERFORMER).toBe(0);

      const futureLeaderCell = gridResponse.grid.find((g) => g.category === 'FUTURE_LEADER');
      expect(futureLeaderCell).toBeDefined();
      expect(futureLeaderCell?.count).toBe(1);
      expect(futureLeaderCell?.employees[0].employeeCode).toBe('EMP-000001');
    });

    it('should return attrition risk list for high/medium risk employees', async () => {
      const highRiskProfile = {
        ...sampleProfile,
        attritionRisk: 'HIGH',
        performanceScore: 52,
      };
      mockRepo.findAllProfiles.mockResolvedValueOnce([highRiskProfile] as any);

      const atRiskList = await service.getAttritionRiskList(orgId);
      expect(atRiskList).toHaveLength(1);
      expect(atRiskList[0].attritionRisk).toBe('HIGH');
      expect(atRiskList[0].riskFactors.length).toBeGreaterThan(0);
    });
  });

  // ==========================================
  // MODULE 7: PERFORMANCE SERVICE & PROMOTIONS
  // ==========================================
  describe('PerformanceService', () => {
    let mockRepo: jest.Mocked<PerformanceRepository>;
    let mockTalentService: jest.Mocked<TalentService>;
    let service: PerformanceService;

    const sampleRecommendation = {
      id: 'promo-01',
      organizationId: orgId,
      employeeId,
      currentDesignationId: 'desig-01',
      recommendedDesignationId: 'desig-02',
      readinessScore: 92,
      status: 'PENDING',
      recommendedBy: managerId,
      createdAt: now,
      updatedAt: now,
      employee: {
        id: employeeId,
        employeeCode: 'EMP-000001',
        user: { firstName: 'Alice', lastName: 'Smith' },
      },
      currentDesignation: { id: 'desig-01', title: 'Senior Engineer' },
      recommendedDesignation: { id: 'desig-02', title: 'Staff Engineer' },
      recommender: {
        id: managerId,
        employeeCode: 'EMP-000002',
        user: { firstName: 'Bob', lastName: 'Manager' },
      },
    };

    beforeEach(() => {
      mockRepo = {
        createPromotionRecommendation: jest.fn(),
        findPromotionById: jest.fn(),
        updatePromotionStatus: jest.fn(),
        updateEmployeeDesignation: jest.fn(),
        findEmployeeWithDesignation: jest.fn(),
        findEmployeeByUserIdOrId: jest.fn(),
        findPromotionCandidates: jest.fn(),
        getSummaryAnalytics: jest.fn(),
      } as unknown as jest.Mocked<PerformanceRepository>;

      mockTalentService = {
        getProfile: jest.fn().mockResolvedValue({
          performanceScore: 92,
        }),
      } as unknown as jest.Mocked<TalentService>;

      service = new PerformanceService(mockRepo, mockFeatures, mockTalentService);
    });

    it('should aggregate performance summary analytics correctly', async () => {
      mockRepo.getSummaryAnalytics.mockResolvedValueOnce({
        profiles: [
          { performanceScore: 90, talentCategory: 'FUTURE_LEADER', employeeId: 'emp-1', employee: { employeeCode: 'EMP-01', user: { firstName: 'A', lastName: 'B' }, department: { name: 'Eng' }, designation: { title: 'Lead' } } },
          { performanceScore: 70, talentCategory: 'EMERGING_TALENT', employeeId: 'emp-2', employee: { employeeCode: 'EMP-02', user: { firstName: 'C', lastName: 'D' }, department: { name: 'HR' }, designation: { title: 'Specialist' } } },
        ],
        goals: [
          { progressPercentage: 100 },
          { progressPercentage: 80 },
        ],
        reviews: [
          { status: 'COMPLETED' },
          { status: 'IN_PROGRESS' },
        ],
      } as any);

      const summary = await service.getSummary(orgId);
      expect(summary.averagePerformanceScore).toBe(80);
      expect(summary.averageGoalCompletionRate).toBe(90);
      expect(summary.totalGoalsCount).toBe(2);
      expect(summary.reviewCompletionRate).toBe(50);
      expect(summary.topPerformers).toHaveLength(2);
      expect(summary.talentDistribution.FUTURE_LEADER).toBe(1);
    });

    it('should return promotion readiness list', async () => {
      mockRepo.findPromotionCandidates.mockResolvedValueOnce([
        {
          employeeId,
          performanceScore: 92,
          promotionReadiness: 'READY_NOW',
          employee: {
            employeeCode: 'EMP-000001',
            user: { firstName: 'Alice', lastName: 'Smith' },
            designation: { title: 'Senior Engineer' },
            department: { name: 'Engineering' },
          },
        },
      ] as any);

      const candidates = await service.getPromotionReadinessList(orgId);
      expect(candidates).toHaveLength(1);
      expect(candidates[0].isEligibleForPromotion).toBe(true);
      expect(candidates[0].performanceScore).toBe(92);
    });

    it('should create promotion recommendation and pull readiness score from talent profile', async () => {
      mockRepo.findEmployeeWithDesignation.mockResolvedValueOnce({
        id: employeeId,
        designationId: 'desig-01',
      } as any);
      mockRepo.findEmployeeByUserIdOrId.mockResolvedValueOnce({
        id: managerId,
      } as any);
      mockRepo.createPromotionRecommendation.mockResolvedValueOnce(sampleRecommendation as any);

      const result = await service.createPromotionRecommendation(orgId, managerId, {
        employeeId,
        recommendedDesignationId: 'desig-02',
      });

      expect(result.id).toBe('promo-01');
      expect(result.readinessScore).toBe(92);
      expect(mockTalentService.getProfile).toHaveBeenCalledWith(orgId, employeeId);
      expect(mockRepo.createPromotionRecommendation).toHaveBeenCalledWith(
        orgId,
        expect.objectContaining({
          readinessScore: 92,
          recommendedDesignationId: 'desig-02',
        })
      );
    });

    it('should update promotion status to APPROVED and update employee designation', async () => {
      mockRepo.findPromotionById.mockResolvedValueOnce(sampleRecommendation as any);
      const approvedRecommendation = {
        ...sampleRecommendation,
        status: 'APPROVED',
      };
      mockRepo.updatePromotionStatus.mockResolvedValueOnce(approvedRecommendation as any);
      mockRepo.updateEmployeeDesignation.mockResolvedValueOnce(undefined);

      const updated = await service.updatePromotionStatus(orgId, 'promo-01', {
        status: 'APPROVED',
      });

      expect(updated.status).toBe('APPROVED');
      expect(mockRepo.updateEmployeeDesignation).toHaveBeenCalledWith(
        orgId,
        sampleRecommendation.employeeId,
        sampleRecommendation.recommendedDesignationId
      );
    });

    it('should throw NotFoundError when updating non-existent promotion recommendation', async () => {
      mockRepo.findPromotionById.mockResolvedValueOnce(null);

      await expect(
        service.updatePromotionStatus(orgId, 'missing-promo', { status: 'REJECTED' })
      ).rejects.toThrow(NotFoundError);
    });
  });
});
