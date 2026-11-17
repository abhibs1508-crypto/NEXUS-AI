import { SearchCitation } from '../ai-shared/ai.types';

// ==========================================
// ENUMS & CLASSIFICATIONS
// ==========================================

export enum AiPromotionReadiness {
  PROMOTION_READY = 'PROMOTION_READY',
  NEAR_READY = 'NEAR_READY',
  DEVELOPMENT_REQUIRED = 'DEVELOPMENT_REQUIRED',
  NOT_READY = 'NOT_READY',
}

export enum AiLeadershipReadiness {
  READY = 'READY',
  NEAR_READY = 'NEAR_READY',
  DEVELOPING = 'DEVELOPING',
  NOT_READY = 'NOT_READY',
}

export enum PromotionScoringCategory {
  PERFORMANCE = 'PERFORMANCE',
  LEARNING_CERTIFICATIONS = 'LEARNING_CERTIFICATIONS',
  RECOGNITION = 'RECOGNITION',
  ENGAGEMENT = 'ENGAGEMENT',
  LEADERSHIP_READINESS = 'LEADERSHIP_READINESS',
  CAREER_GROWTH = 'CAREER_GROWTH',
}

export enum MobilityType {
  DEPARTMENT_TRANSFER = 'DEPARTMENT_TRANSFER',
  ROLE_CHANGE = 'ROLE_CHANGE',
  CROSS_FUNCTIONAL = 'CROSS_FUNCTIONAL',
  CAREER_GROWTH = 'CAREER_GROWTH',
}

export enum SuccessionReadinessType {
  IMMEDIATE = 'IMMEDIATE',
  READY_IN_1_YEAR = 'READY_IN_1_YEAR',
  READY_IN_2_YEARS = 'READY_IN_2_YEARS',
  LONG_TERM = 'LONG_TERM',
}

export enum BenchStrengthType {
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW',
}

// ==========================================
// DTOs (REQUESTS)
// ==========================================

export interface PromotionAssessDto {
  employeeId: string;
  targetDesignationId?: string;
  overrideWeights?: Record<string, number>;
}

export interface CareerPathDto {
  employeeId: string;
  targetPosition?: string;
  targetDepartmentId?: string;
  timelineMonths?: number;
}

export interface InternalMobilityDto {
  employeeId: string;
  mobilityType?: MobilityType | string;
  targetDepartmentId?: string;
  targetDesignationId?: string;
}

export interface SuccessionDto {
  targetDesignationId: string;
  departmentId?: string;
  minReadinessScore?: number;
}

export interface LeadershipReadinessDto {
  employeeId: string;
}

export interface PromotionFeedbackDto {
  assessmentId: string;
  rating: number;
  comments?: string;
}

// ==========================================
// RESPONSE INTERFACES
// ==========================================

export interface CategoryScoreItem {
  category: PromotionScoringCategory | string;
  score: number; // 0 - 100
  weight: number; // e.g. 0.40
  weightedScore: number;
  rationale: string;
  metricEvidence?: Record<string, unknown>;
}

export interface PromotionAssessmentResponse {
  assessmentId: string;
  employeeId: string;
  fullName: string;
  currentDesignation: string;
  targetDesignation?: string;
  overallScore: number; // 0 - 100
  readiness: AiPromotionReadiness;
  scores: CategoryScoreItem[];
  supportingEvidence: string;
  positiveFactors: string[];
  gapAreas: string[];
  recommendedActions: string[];
  confidenceScore: number;
  sources: SearchCitation[];
  assessedAt: Date;
}

export interface CareerPathResponse {
  recommendationId: string;
  employeeId: string;
  fullName: string;
  currentPosition: string;
  targetPosition: string;
  timelineMonths: number;
  skillRequirements: string[];
  missingSkills: string[];
  requiredCertifications: string[];
  recommendedCourses: string[];
  projectRecommendations: string[];
  rationale: string;
  confidenceScore: number;
  sources: SearchCitation[];
}

export interface InternalMobilityResponse {
  recommendationId: string;
  employeeId: string;
  fullName: string;
  mobilityType: string;
  targetDepartment?: string;
  targetDesignation?: string;
  skillMatchPercentage: number;
  performanceRating: number;
  careerAspirationsMatch: string;
  learningHistorySummary: string;
  reasoning: string;
  confidenceScore: number;
  sources: SearchCitation[];
}

export interface SuccessionCandidateItem {
  candidateId: string;
  employeeId: string;
  fullName: string;
  currentDesignation: string;
  readinessScore: number;
  replacementReadiness: SuccessionReadinessType | string;
  benchStrength: BenchStrengthType | string;
  leadershipCoverageScore: number;
  riskAreas: string[];
  mitigationPlan: string;
  confidenceScore: number;
}

export interface SuccessionResponse {
  targetDesignationId: string;
  designationTitle: string;
  candidatesCount: number;
  benchStrength: BenchStrengthType | string;
  leadershipCoverageScore: number;
  candidates: SuccessionCandidateItem[];
  sources: SearchCitation[];
}

export interface LeadershipReadinessResponse {
  assessmentId: string;
  employeeId: string;
  fullName: string;
  readiness: AiLeadershipReadiness;
  overallScore: number;
  breakdown: {
    programParticipationScore: number;
    performanceConsistencyScore: number;
    recognitionPatternsScore: number;
    communityContributionsScore: number;
    mentoringActivityScore: number;
    decisionMakingScore: number;
  };
  supportingEvidence: string;
  leadershipStrengths: string[];
  developmentNeeds: string[];
  confidenceScore: number;
  sources: SearchCitation[];
}
