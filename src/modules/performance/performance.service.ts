import { NotFoundError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditLogger } from '../../core/logger/logger';
import { FeatureFlagKey } from '../features/features.constants';
import { featuresService, FeaturesService } from '../features/features.service';
import { talentService, TalentService } from '../talent/talent.service';
import { PromotionReadiness, TalentCategory } from '../talent/talent.types';
import {
  performanceRepository,
  PerformanceRepository,
  PromotionRecommendationWithRelations,
} from './performance.repository';
import {
  CreatePromotionRecommendationDto,
  PerformanceSummaryResponseDto,
  PromotionCandidateDto,
  PromotionRecommendationResponseDto,
  UpdatePromotionStatusDto,
} from './performance.types';

export class PerformanceService {
  constructor(
    private readonly repository: PerformanceRepository = performanceRepository,
    private readonly features: FeaturesService = featuresService,
    private readonly talent: TalentService = talentService
  ) {}

  private async assertPerformanceFeaturesEnabled(organizationId: string): Promise<void> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.PERFORMANCE);
  }

  private mapPromotion(p: PromotionRecommendationWithRelations): PromotionRecommendationResponseDto {
    return {
      id: p.id,
      organizationId: p.organizationId,
      employeeId: p.employeeId,
      employeeCode: p.employee?.employeeCode,
      employeeName: p.employee?.user
        ? `${p.employee.user.firstName} ${p.employee.user.lastName}`
        : undefined,
      currentDesignationId: p.currentDesignationId,
      currentDesignationTitle: p.currentDesignation?.title,
      recommendedDesignationId: p.recommendedDesignationId,
      recommendedDesignationTitle: p.recommendedDesignation?.title,
      readinessScore: p.readinessScore,
      status: p.status,
      recommendedBy: p.recommendedBy,
      recommenderName: p.recommender?.user
        ? `${p.recommender.user.firstName} ${p.recommender.user.lastName}`
        : undefined,
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
    };
  }

  public async getSummary(organizationId: string): Promise<PerformanceSummaryResponseDto> {
    await this.assertPerformanceFeaturesEnabled(organizationId);

    const { profiles, goals, reviews } = await this.repository.getSummaryAnalytics(organizationId);

    const averagePerformanceScore =
      profiles.length > 0
        ? Math.round(
            (profiles.reduce((sum, p) => sum + p.performanceScore, 0) / profiles.length) * 100
          ) / 100
        : 0;

    const averageGoalCompletionRate =
      goals.length > 0
        ? Math.round(
            (goals.reduce((sum, g) => sum + g.progressPercentage, 0) / goals.length) * 100
          ) / 100
        : 0;

    const completedReviewsCount = reviews.filter((r) => r.status === 'COMPLETED').length;
    const reviewCompletionRate =
      reviews.length > 0
        ? Math.round((completedReviewsCount / reviews.length) * 100 * 100) / 100
        : 0;

    const talentDistribution: Record<TalentCategory, number> = {
      FUTURE_LEADER: 0,
      HIGH_POTENTIAL: 0,
      CORE_PERFORMER: 0,
      TRUSTED_EXPERT: 0,
      EMERGING_TALENT: 0,
      INCONSISTENT_PERFORMER: 0,
      LOW_POTENTIAL: 0,
      LOW_PERFORMER: 0,
      AT_RISK_TALENT: 0,
    };

    for (const p of profiles) {
      const cat = p.talentCategory as TalentCategory;
      if (talentDistribution[cat] !== undefined) {
        talentDistribution[cat] += 1;
      }
    }

    const sortedProfiles = [...profiles].sort((a, b) => b.performanceScore - a.performanceScore);
    const topPerformers = sortedProfiles.slice(0, 5).map((p) => ({
      employeeId: p.employeeId,
      employeeCode: p.employee.employeeCode,
      employeeName: `${p.employee.user.firstName} ${p.employee.user.lastName}`,
      departmentName: p.employee.department?.name,
      designationTitle: p.employee.designation?.title,
      performanceScore: p.performanceScore,
      talentCategory: p.talentCategory as TalentCategory,
    }));

    return {
      organizationId,
      averagePerformanceScore,
      averageGoalCompletionRate,
      totalGoalsCount: goals.length,
      reviewCompletionRate,
      totalReviewsCount: reviews.length,
      talentDistribution,
      topPerformers,
    };
  }

  public async getPromotionReadinessList(organizationId: string): Promise<PromotionCandidateDto[]> {
    await this.assertPerformanceFeaturesEnabled(organizationId);

    const candidates = await this.repository.findPromotionCandidates(organizationId);
    return candidates.map((c) => ({
      employeeId: c.employeeId,
      employeeCode: c.employee.employeeCode,
      employeeName: `${c.employee.user.firstName} ${c.employee.user.lastName}`,
      departmentName: c.employee.department?.name,
      currentDesignation: c.employee.designation?.title ?? 'Not Assigned',
      performanceScore: c.performanceScore,
      promotionReadiness: c.promotionReadiness as PromotionReadiness,
      isEligibleForPromotion: c.promotionReadiness === 'READY_NOW',
    }));
  }

  public async createPromotionRecommendation(
    organizationId: string,
    recommenderEmployeeId: string,
    dto: CreatePromotionRecommendationDto
  ): Promise<PromotionRecommendationResponseDto> {
    await this.assertPerformanceFeaturesEnabled(organizationId);

    const emp = await this.repository.findEmployeeWithDesignation(organizationId, dto.employeeId);
    if (!emp) {
      throw new NotFoundError('Employee not found', ErrorCode.EMPLOYEE_NOT_FOUND);
    }

    const currentDesignationId = emp.designationId ?? dto.recommendedDesignationId;

    // Get readiness score from talent profile
    const profile = await this.talent.getProfile(organizationId, dto.employeeId);
    const readinessScore = profile.performanceScore;

    const recommenderEmp = await this.repository.findEmployeeByUserIdOrId(
      organizationId,
      recommenderEmployeeId
    );
    const validRecommenderId = recommenderEmp?.id ?? dto.employeeId;

    const recommendation = await this.repository.createPromotionRecommendation(organizationId, {
      employeeId: dto.employeeId,
      currentDesignationId,
      recommendedDesignationId: dto.recommendedDesignationId,
      readinessScore,
      recommendedBy: validRecommenderId,
    });

    auditLogger.info('Promotion recommendation created successfully', {
      organizationId,
      recommendationId: recommendation.id,
      employeeId: dto.employeeId,
      recommendedDesignationId: dto.recommendedDesignationId,
    });

    return this.mapPromotion(recommendation);
  }

  public async updatePromotionStatus(
    organizationId: string,
    id: string,
    dto: UpdatePromotionStatusDto
  ): Promise<PromotionRecommendationResponseDto> {
    await this.assertPerformanceFeaturesEnabled(organizationId);

    const recommendation = await this.repository.findPromotionById(organizationId, id);
    if (!recommendation) {
      throw new NotFoundError(
        'Promotion recommendation not found',
        ErrorCode.PROMOTION_RECOMMENDATION_NOT_FOUND
      );
    }

    const updated = await this.repository.updatePromotionStatus(organizationId, id, dto.status);

    if (dto.status === 'APPROVED') {
      await this.repository.updateEmployeeDesignation(
        organizationId,
        recommendation.employeeId,
        recommendation.recommendedDesignationId
      );
    }

    auditLogger.info('Promotion recommendation status updated successfully', {
      organizationId,
      recommendationId: id,
      status: dto.status,
    });

    return this.mapPromotion(updated);
  }
}

export const performanceService = new PerformanceService();
