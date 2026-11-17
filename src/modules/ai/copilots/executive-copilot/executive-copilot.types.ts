import { SearchCitation } from '../../ai-shared/ai.types';
import {
  AiExecutiveIntent,
  AiOrganizationHealthLevel,
  AiWorkforceRiskTier,
  AiStrategicDomain,
} from '@prisma/client';

export {
  AiExecutiveIntent,
  AiOrganizationHealthLevel,
  AiWorkforceRiskTier,
  AiStrategicDomain,
};

export interface ExecutiveChatDto {
  query: string;
  conversationId?: string;
  maxTokens?: number;
}

export interface OrganizationHealthDto {
  departmentId?: string;
  includeObservations?: boolean;
}

export interface WorkforceRiskDto {
  minRiskScore?: number;
  departmentId?: string;
}

export interface TalentGapDto {
  departmentId?: string;
  targetRole?: string;
  horizonMonths?: number;
}

export interface SuccessionExecutiveDto {
  departmentId?: string;
  criticalOnly?: boolean;
}

export interface PromotionPipelineDto {
  departmentId?: string;
  readinessTier?: string;
}

export interface WorkforceStrategyDto {
  domain?: AiStrategicDomain;
  strategicObjective?: string;
  horizon?: 'SHORT_TERM' | 'MEDIUM_TERM' | 'LONG_TERM';
}

export interface ExecutiveFeedbackDto {
  queryId: string;
  rating: number;
  comments?: string;
}

export interface ExecutiveChatResponse {
  queryId: string;
  intent: AiExecutiveIntent;
  executiveSummary: string;
  supportingData: Record<string, unknown>;
  riskAnalysis?: string;
  recommendedActions: string[];
  businessImpact: string;
  confidenceScore: number;
  sources: SearchCitation[];
}

export interface ExecutiveDashboardMetricsResponse {
  organizationHealthScore: number;
  organizationHealthLevel: AiOrganizationHealthLevel;
  attritionRiskIndex: number;
  promotionReadinessIndex: number;
  leadershipPipelineIndex: number;
  learningEffectivenessScore: number;
  engagementScore: number;
  sentimentScore: number;
  talentGapScore: number;
  successionCoveragePercentage: number;
  retentionEffectivenessPercentage: number;
  departmentHealthRankings: Array<{
    departmentId: string;
    departmentName: string;
    healthScore: number;
    riskTier: AiWorkforceRiskTier;
  }>;
  recentStrategicInitiatives: Array<{
    id: string;
    title: string;
    domain: AiStrategicDomain;
    roi: string;
  }>;
  sources: SearchCitation[];
}

export interface OrganizationHealthResponse {
  snapshotId: string;
  healthScore: number;
  healthLevel: AiOrganizationHealthLevel;
  indices: {
    engagement: number;
    sentiment: number;
    learning: number;
    leadership: number;
  };
  departmentScores: Array<{ departmentName: string; score: number }>;
  criticalObservations: string[];
  improvementPriorities: string[];
  confidenceScore: number;
  sources: SearchCitation[];
}

export interface WorkforceRiskResponse {
  assessmentId: string;
  riskScore: number;
  riskTier: AiWorkforceRiskTier;
  breakdown: {
    attritionExposure: number;
    successionDeficit: number;
    skillVulnerability: number;
    burnoutSignal: number;
  };
  highRiskDepartments: Array<{
    departmentName: string;
    riskScore: number;
    primaryDrivers: string[];
  }>;
  mitigationRoadmap: string[];
  confidenceScore: number;
  sources: SearchCitation[];
}

export interface TalentGapResponse {
  analysisId: string;
  departmentName: string;
  gapScore: number;
  currentSkills: string[];
  requiredSkills: string[];
  missingSkills: string[];
  futureSkills: string[];
  hiringRecommendations: string[];
  learningRecommendations: string[];
  confidenceScore: number;
  sources: SearchCitation[];
}

export interface SuccessionExecutiveResponse {
  overallSuccessionRiskScore: number;
  benchStrengthRating: string;
  leadershipCoveragePercentage: number;
  criticalRolesAnalyzed: number;
  successionPipeline: Array<{
    designationTitle: string;
    incumbentCount: number;
    readySuccessorsCount: number;
    benchStrength: string;
  }>;
  sources: SearchCitation[];
}

export interface PromotionPipelineResponse {
  promotionReadyCount: number;
  nearReadyCount: number;
  leadershipReadyCount: number;
  topCandidates: Array<{
    employeeId: string;
    fullName: string;
    currentDesignation: string;
    readiness: string;
    score: number;
  }>;
  promotionForecast: string;
  sources: SearchCitation[];
}

export interface WorkforceStrategyResponse {
  recommendationId: string;
  domain: AiStrategicDomain;
  title: string;
  rationale: string;
  strategicInitiatives: string[];
  estimatedRoi: string;
  implementationHorizon: string;
  resourceRequirements: string[];
  confidenceScore: number;
  sources: SearchCitation[];
}
