import { PromotionReadiness, TalentCategory } from '../talent/talent.types';

export type PromotionStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface CreatePromotionRecommendationDto {
  employeeId: string;
  recommendedDesignationId: string;
  notes?: string;
}

export interface UpdatePromotionStatusDto {
  status: 'APPROVED' | 'REJECTED';
  reviewNotes?: string;
}

export interface PromotionRecommendationResponseDto {
  id: string;
  organizationId: string;
  employeeId: string;
  employeeCode?: string;
  employeeName?: string;
  currentDesignationId: string;
  currentDesignationTitle?: string;
  recommendedDesignationId: string;
  recommendedDesignationTitle?: string;
  readinessScore: number;
  status: string;
  recommendedBy: string;
  recommenderName?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface PromotionCandidateDto {
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  departmentName?: string;
  currentDesignation: string;
  performanceScore: number;
  promotionReadiness: PromotionReadiness;
  isEligibleForPromotion: boolean;
}

export interface PerformanceSummaryResponseDto {
  organizationId: string;
  averagePerformanceScore: number;
  averageGoalCompletionRate: number;
  totalGoalsCount: number;
  reviewCompletionRate: number;
  totalReviewsCount: number;
  talentDistribution: Record<TalentCategory, number>;
  topPerformers: Array<{
    employeeId: string;
    employeeCode: string;
    employeeName: string;
    departmentName?: string;
    designationTitle?: string;
    performanceScore: number;
    talentCategory: TalentCategory;
  }>;
}
