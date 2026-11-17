import { ConflictError, NotFoundError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditLogger } from '../../core/logger/logger';
import { FeatureFlagKey } from '../features/features.constants';
import { featuresService, FeaturesService } from '../features/features.service';
import {
  PerformanceReviewWithRelations,
  reviewsRepository,
  ReviewsRepository,
} from './reviews.repository';
import {
  CreateReviewCycleDto,
  PerformanceReviewResponseDto,
  ReviewCycleResponseDto,
  SubmitManagerReviewDto,
  SubmitSelfAssessmentDto,
} from './reviews.types';

export class ReviewsService {
  constructor(
    private readonly repository: ReviewsRepository = reviewsRepository,
    private readonly features: FeaturesService = featuresService
  ) {}

  private async assertPerformanceFeaturesEnabled(organizationId: string): Promise<void> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.PERFORMANCE);
  }

  private mapReview(r: PerformanceReviewWithRelations): PerformanceReviewResponseDto {
    return {
      id: r.id,
      organizationId: r.organizationId,
      reviewCycleId: r.reviewCycleId,
      reviewCycleName: r.reviewCycle?.name,
      employeeId: r.employeeId,
      employeeCode: r.employee?.employeeCode,
      employeeName: r.employee?.user
        ? `${r.employee.user.firstName} ${r.employee.user.lastName}`
        : undefined,
      managerId: r.managerId,
      managerName: r.manager?.user
        ? `${r.manager.user.firstName} ${r.manager.user.lastName}`
        : undefined,
      overallRating: r.overallRating,
      status: r.status,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
      selfAssessment: r.selfAssessment
        ? {
            id: r.selfAssessment.id,
            reviewId: r.selfAssessment.reviewId,
            employeeId: r.selfAssessment.employeeId,
            achievements: r.selfAssessment.achievements,
            challenges: r.selfAssessment.challenges,
            learning: r.selfAssessment.learning,
            improvements: r.selfAssessment.improvements,
            futureGoals: r.selfAssessment.futureGoals,
            submittedAt: r.selfAssessment.submittedAt,
          }
        : null,
      managerReview: r.managerReview
        ? {
            id: r.managerReview.id,
            reviewId: r.managerReview.reviewId,
            managerId: r.managerReview.managerId,
            rating: r.managerReview.rating,
            strengths: r.managerReview.strengths,
            weaknesses: r.managerReview.weaknesses,
            recommendations: r.managerReview.recommendations,
            promotionRecommended: r.managerReview.promotionRecommended,
            submittedAt: r.managerReview.submittedAt,
          }
        : null,
    };
  }

  public async createCycle(
    organizationId: string,
    dto: CreateReviewCycleDto
  ): Promise<ReviewCycleResponseDto> {
    await this.assertPerformanceFeaturesEnabled(organizationId);

    const cycle = await this.repository.createCycle(organizationId, dto);

    auditLogger.info('Review cycle created successfully', {
      organizationId,
      cycleId: cycle.id,
      name: cycle.name,
    });

    return cycle;
  }

  public async listCycles(organizationId: string): Promise<ReviewCycleResponseDto[]> {
    await this.assertPerformanceFeaturesEnabled(organizationId);

    const cycles = await this.repository.findCycles(organizationId);
    return cycles.map((c) => ({
      id: c.id,
      organizationId: c.organizationId,
      name: c.name,
      reviewType: c.reviewType,
      startDate: c.startDate,
      endDate: c.endDate,
      status: c.status,
      totalReviews: c._count.reviews,
      completedReviews: c.reviews.filter((r) => r.status === 'COMPLETED').length,
      createdAt: c.createdAt,
      updatedAt: c.updatedAt,
    }));
  }

  public async startCycle(organizationId: string, cycleId: string): Promise<ReviewCycleResponseDto> {
    await this.assertPerformanceFeaturesEnabled(organizationId);

    const cycle = await this.repository.findCycleById(organizationId, cycleId);
    if (!cycle) {
      throw new NotFoundError('Review cycle not found', ErrorCode.REVIEW_CYCLE_NOT_FOUND);
    }

    if (cycle.status === 'CLOSED' || cycle.status === 'ARCHIVED') {
      throw new ConflictError(
        'Cannot start a closed or archived review cycle',
        ErrorCode.REVIEW_CYCLE_ALREADY_CLOSED
      );
    }

    const updatedCycle = await this.repository.updateCycleStatus(organizationId, cycleId, 'ACTIVE');

    // Generate PerformanceReview records for active employees
    const employees = await this.repository.getActiveEmployeesWithManagers(organizationId);
    if (employees.length > 0) {
      const reviewsData = employees.map((emp) => ({
        organizationId,
        reviewCycleId: cycleId,
        employeeId: emp.id,
        managerId: emp.managerId ?? emp.id,
        status: 'PENDING',
      }));

      await this.repository.createPerformanceReviewsBatch(reviewsData);
    }

    auditLogger.info('Review cycle started and employee appraisals generated', {
      organizationId,
      cycleId,
      employeesCount: employees.length,
    });

    return updatedCycle;
  }

  public async submitSelfAssessment(
    organizationId: string,
    reviewId: string,
    dto: SubmitSelfAssessmentDto
  ): Promise<PerformanceReviewResponseDto> {
    await this.assertPerformanceFeaturesEnabled(organizationId);

    const review = await this.repository.findReviewById(organizationId, reviewId);
    if (!review) {
      throw new NotFoundError('Performance review not found', ErrorCode.PERFORMANCE_REVIEW_NOT_FOUND);
    }

    if (review.selfAssessment) {
      throw new ConflictError(
        'Self assessment has already been submitted for this review',
        ErrorCode.SELF_ASSESSMENT_ALREADY_SUBMITTED
      );
    }

    await this.repository.createSelfAssessment(
      organizationId,
      reviewId,
      review.employeeId,
      dto
    );

    if (review.status === 'PENDING') {
      await this.repository.updateReviewStatusAndRating(organizationId, reviewId, 'IN_PROGRESS');
    }

    const updated = await this.repository.findReviewById(organizationId, reviewId);
    return this.mapReview(updated!);
  }

  public async submitManagerReview(
    organizationId: string,
    reviewId: string,
    dto: SubmitManagerReviewDto
  ): Promise<PerformanceReviewResponseDto> {
    await this.assertPerformanceFeaturesEnabled(organizationId);

    const review = await this.repository.findReviewById(organizationId, reviewId);
    if (!review) {
      throw new NotFoundError('Performance review not found', ErrorCode.PERFORMANCE_REVIEW_NOT_FOUND);
    }

    if (review.managerReview) {
      throw new ConflictError(
        'Manager review has already been submitted for this review',
        ErrorCode.MANAGER_REVIEW_ALREADY_SUBMITTED
      );
    }

    await this.repository.createManagerReview(
      organizationId,
      reviewId,
      review.managerId,
      dto
    );

    // Rating scale: 1.0 - 5.0
    const overallRating = Math.round(dto.rating * 10) / 10;
    await this.repository.updateReviewStatusAndRating(
      organizationId,
      reviewId,
      'COMPLETED',
      overallRating
    );

    auditLogger.info('Manager review submitted and appraisal completed', {
      organizationId,
      reviewId,
      rating: overallRating,
    });

    const updated = await this.repository.findReviewById(organizationId, reviewId);
    return this.mapReview(updated!);
  }

  public async getPerformanceReview(
    organizationId: string,
    reviewId: string
  ): Promise<PerformanceReviewResponseDto> {
    await this.assertPerformanceFeaturesEnabled(organizationId);

    const review = await this.repository.findReviewById(organizationId, reviewId);
    if (!review) {
      throw new NotFoundError('Performance review not found', ErrorCode.PERFORMANCE_REVIEW_NOT_FOUND);
    }

    return this.mapReview(review);
  }
}

export const reviewsService = new ReviewsService();
