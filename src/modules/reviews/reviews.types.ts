export type ReviewType = 'MONTHLY' | 'QUARTERLY' | 'HALF_YEARLY' | 'ANNUAL';
export type ReviewCycleStatus = 'DRAFT' | 'ACTIVE' | 'CLOSED' | 'ARCHIVED';
export type PerformanceReviewStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';

export interface CreateReviewCycleDto {
  name: string;
  reviewType: ReviewType;
  startDate: string;
  endDate: string;
}

export interface SubmitSelfAssessmentDto {
  achievements: string;
  challenges: string;
  learning: string;
  improvements: string;
  futureGoals: string;
}

export interface SubmitManagerReviewDto {
  rating: number; // 1.0 - 5.0
  strengths: string;
  weaknesses: string;
  recommendations: string;
  promotionRecommended?: boolean;
}

export interface ReviewCycleResponseDto {
  id: string;
  organizationId: string;
  name: string;
  reviewType: string;
  startDate: Date;
  endDate: Date;
  status: string;
  totalReviews?: number;
  completedReviews?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface SelfAssessmentResponseDto {
  id: string;
  reviewId: string;
  employeeId: string;
  achievements: string;
  challenges: string;
  learning: string;
  improvements: string;
  futureGoals: string;
  submittedAt: Date;
}

export interface ManagerReviewResponseDto {
  id: string;
  reviewId: string;
  managerId: string;
  managerName?: string;
  rating: number;
  strengths: string;
  weaknesses: string;
  recommendations: string;
  promotionRecommended: boolean;
  submittedAt: Date;
}

export interface PerformanceReviewResponseDto {
  id: string;
  organizationId: string;
  reviewCycleId: string;
  reviewCycleName?: string;
  employeeId: string;
  employeeCode?: string;
  employeeName?: string;
  managerId: string;
  managerName?: string;
  overallRating: number | null;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  selfAssessment?: SelfAssessmentResponseDto | null;
  managerReview?: ManagerReviewResponseDto | null;
}
