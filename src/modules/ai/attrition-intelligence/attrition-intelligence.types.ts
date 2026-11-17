import { SearchCitation } from '../ai-shared/ai.types';
import {
  AiFlightRiskLevel,
  AiAttritionScoringCategory,
  AiRetentionInterventionStatus,
  AiRetentionInterventionType,
} from '@prisma/client';

export {
  AiFlightRiskLevel,
  AiAttritionScoringCategory,
  AiRetentionInterventionStatus,
  AiRetentionInterventionType,
};

export const ATTRITION_DEFAULT_WEIGHTS = {
  [AiAttritionScoringCategory.ENGAGEMENT]: 0.25,
  [AiAttritionScoringCategory.SENTIMENT]: 0.20,
  [AiAttritionScoringCategory.RECOGNITION]: 0.10,
  [AiAttritionScoringCategory.LEARNING_ACTIVITY]: 0.10,
  [AiAttritionScoringCategory.CAREER_GROWTH]: 0.10,
  [AiAttritionScoringCategory.PERFORMANCE_CHANGE]: 0.10,
  [AiAttritionScoringCategory.ATTENDANCE_LEAVE]: 0.10,
  [AiAttritionScoringCategory.PROMOTION_READINESS]: 0.05,
} as const;

export interface AttritionAssessDto {
  employeeId: string;
  overrideWeights?: Record<string, number>;
}

export interface RetentionPlanDto {
  employeeId: string;
  targetUrgency?: 'IMMEDIATE' | 'HIGH' | 'MEDIUM' | 'LOW';
  focusAreas?: string[];
}

export interface DepartmentRiskDto {
  departmentId?: string;
  minRiskScore?: number;
}

export interface RetentionInterventionDto {
  employeeId: string;
  assessmentId?: string;
  interventionType: AiRetentionInterventionType;
  ownerId?: string;
  details: string;
  dueDate?: string;
}

export interface RetentionInterventionUpdateDto {
  status?: AiRetentionInterventionStatus;
  outcomeNotes?: string;
  effectivenessRating?: number;
}

export interface AttritionFeedbackDto {
  assessmentId: string;
  rating: number;
  comments?: string;
}

export interface AttritionCategoryScoreItem {
  category: AiAttritionScoringCategory;
  score: number; // 0 - 100 risk score
  weight: number;
  weightedScore: number;
  rationale: string;
  metricEvidence?: Record<string, unknown>;
}

export interface AttritionAssessmentResponse {
  assessmentId: string;
  employeeId: string;
  fullName: string;
  currentDesignation: string;
  departmentName: string;
  riskScore: number;
  riskLevel: AiFlightRiskLevel;
  scores: AttritionCategoryScoreItem[];
  supportingEvidence: string;
  positiveIndicators: string[];
  negativeIndicators: string[];
  recommendedActions: string[];
  confidenceScore: number;
  sources: SearchCitation[];
  assessedAt: Date;
}

export interface RetentionRecommendationItem {
  id?: string;
  category: string;
  title: string;
  description: string;
  urgency: 'IMMEDIATE' | 'HIGH' | 'MEDIUM' | 'LOW';
  actionItems: string[];
  expectedImpact: string;
}

export interface RetentionPlanResponse {
  planId: string;
  employeeId: string;
  fullName: string;
  currentDesignation: string;
  riskLevel: AiFlightRiskLevel;
  recommendations: RetentionRecommendationItem[];
  summary: string;
  confidenceScore: number;
  sources: SearchCitation[];
}

export interface TopRiskEmployeeItem {
  employeeId: string;
  fullName: string;
  designationTitle: string;
  riskScore: number;
  riskLevel: AiFlightRiskLevel;
  primaryDrivers: string[];
}

export interface DepartmentRiskResponse {
  departmentId?: string;
  departmentName: string;
  averageRiskScore: number;
  riskDistribution: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  totalEmployees: number;
  topRiskEmployees: TopRiskEmployeeItem[];
  sentimentTrend: string;
  engagementTrend: string;
  retentionSuccessMetrics: {
    activeInterventions: number;
    resolvedInterventions: number;
    successRatePercentage: number;
  };
  sources: SearchCitation[];
}

export interface RetentionInterventionResponse {
  interventionId: string;
  employeeId: string;
  assessmentId?: string | null;
  interventionType: AiRetentionInterventionType;
  status: AiRetentionInterventionStatus;
  ownerId?: string | null;
  details: string;
  dueDate?: Date | null;
  completedAt?: Date | null;
  outcomeNotes?: string | null;
  effectivenessRating?: number | null;
  createdAt: Date;
}
