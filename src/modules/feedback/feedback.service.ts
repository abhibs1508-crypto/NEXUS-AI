import { ConflictError, NotFoundError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditLogger } from '../../core/logger/logger';
import { FeatureFlagKey } from '../features/features.constants';
import { featuresService, FeaturesService } from '../features/features.service';
import { feedbackRepository, FeedbackRepository } from './feedback.repository';
import {
  CreateFeedbackRequestDto,
  EmployeeFeedbackSummaryResponseDto,
  FeedbackItemResponseDto,
  SubmitFeedbackResponseDto,
} from './feedback.types';

export class FeedbackService {
  constructor(
    private readonly repository: FeedbackRepository = feedbackRepository,
    private readonly features: FeaturesService = featuresService
  ) {}

  private async assertPerformanceFeaturesEnabled(organizationId: string): Promise<void> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.PERFORMANCE);
  }

  public async requestFeedback(
    organizationId: string,
    dto: CreateFeedbackRequestDto
  ): Promise<{ id: string; status: string; anonymous: boolean }> {
    await this.assertPerformanceFeaturesEnabled(organizationId);

    const req = await this.repository.createRequest(organizationId, dto);

    auditLogger.info('360 Feedback requested successfully', {
      organizationId,
      feedbackRequestId: req.id,
      employeeId: dto.employeeId,
      reviewerId: dto.reviewerId,
    });

    return {
      id: req.id,
      status: req.status,
      anonymous: req.anonymous,
    };
  }

  public async submitFeedback(
    organizationId: string,
    dto: SubmitFeedbackResponseDto
  ): Promise<{ id: string; rating: number; submittedAt: Date }> {
    await this.assertPerformanceFeaturesEnabled(organizationId);

    const req = await this.repository.findRequestById(organizationId, dto.feedbackRequestId);
    if (!req) {
      throw new NotFoundError('Feedback request not found', ErrorCode.FEEDBACK_REQUEST_NOT_FOUND);
    }

    if (req.response) {
      throw new ConflictError('Feedback has already been submitted', ErrorCode.FEEDBACK_ALREADY_SUBMITTED);
    }

    const resp = await this.repository.createResponse(organizationId, dto);

    auditLogger.info('360 Feedback response submitted successfully', {
      organizationId,
      feedbackRequestId: dto.feedbackRequestId,
      rating: dto.rating,
    });

    return {
      id: resp.id,
      rating: resp.rating,
      submittedAt: resp.submittedAt,
    };
  }

  public async getEmployeeFeedback(
    organizationId: string,
    employeeId: string
  ): Promise<EmployeeFeedbackSummaryResponseDto> {
    await this.assertPerformanceFeaturesEnabled(organizationId);

    const requests = await this.repository.findFeedbackByEmployeeId(organizationId, employeeId);

    const feedbacks: FeedbackItemResponseDto[] = requests
      .filter((r) => r.response !== null && r.response !== undefined)
      .map((r) => {
        const resp = r.response!;
        const isAnonymous = r.anonymous;
        return {
          id: resp.id,
          feedbackRequestId: r.id,
          reviewId: r.reviewId,
          employeeId: r.employeeId,
          reviewerId: isAnonymous ? null : r.reviewerId,
          reviewerName: isAnonymous
            ? 'Anonymous Reviewer'
            : `${r.reviewer.user.firstName} ${r.reviewer.user.lastName}`,
          feedbackType: r.feedbackType,
          anonymous: isAnonymous,
          rating: resp.rating,
          comments: resp.comments,
          submittedAt: resp.submittedAt,
        };
      });

    const totalFeedbacks = feedbacks.length;
    const averageRating =
      totalFeedbacks > 0
        ? Math.round(
            (feedbacks.reduce((sum, item) => sum + item.rating, 0) / totalFeedbacks) * 10
          ) / 10
        : 0;

    return {
      employeeId,
      averageRating,
      totalFeedbacks,
      feedbacks,
    };
  }
}

export const feedbackService = new FeedbackService();
