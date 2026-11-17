import {
  AiConversationStatus,
  AiMessageRole,
  AiConversation,
  AiMessage,
  AiPromptExecution,
  AiCopilotFeedback,
} from '@prisma/client';
import { SearchCitation } from '../../ai-shared/ai.types';

export {
  AiConversationStatus,
  AiMessageRole,
};

export type {
  AiConversation,
  AiMessage,
  AiPromptExecution,
  AiCopilotFeedback,
};

export const CopilotIntent = {
  POLICY_QUESTION: 'POLICY_QUESTION',
  EMPLOYEE_SUMMARY: 'EMPLOYEE_SUMMARY',
  WORKFORCE_ANALYTICS: 'WORKFORCE_ANALYTICS',
  DEVELOPMENT_PLAN: 'DEVELOPMENT_PLAN',
  TRAINING_RECOMMENDATION: 'TRAINING_RECOMMENDATION',
  GENERAL_INFORMATION: 'GENERAL_INFORMATION',
  UNKNOWN: 'UNKNOWN',
} as const;

export type CopilotIntentType = (typeof CopilotIntent)[keyof typeof CopilotIntent];

export interface CopilotChatDto {
  query: string;
  conversationId?: string;
  targetCollection?: string;
  maxTokens?: number;
}

export interface CopilotResponseDto {
  conversationId: string;
  messageId: string;
  answer: string;
  intent: CopilotIntentType;
  confidenceScore: number;
  sources: SearchCitation[];
  retrievedReferences: string[];
  latencyMs: number;
  model: string;
}

export interface EmployeeSummaryDto {
  employeeId: string;
  includePrivateNotes?: boolean;
}

export interface EmployeeSummaryResponse {
  employeeId: string;
  fullName: string;
  department: string;
  designation: string;
  executiveSummary: string;
  strengths: string[];
  riskAreas: string[];
  achievements: string[];
  developmentAreas: string[];
  metrics: {
    goalsCompleted: number;
    activeGoals: number;
    coursesEnrolled: number;
    certificationsEarned: number;
    recognitionsReceived: number;
    pendingApprovals: number;
  };
  sources: SearchCitation[];
  confidenceScore: number;
}

export interface DevelopmentPlanDto {
  employeeId?: string;
  roleTitle?: string;
  targetRole?: string;
  timeframes?: string[];
}

export interface DevelopmentMilestone {
  timeframe: '30_DAYS' | '60_DAYS' | '90_DAYS';
  title: string;
  objectives: string[];
  actionItems: string[];
  recommendedCourses: string[];
  targetCertifications: string[];
}

export interface DevelopmentPlanResponse {
  targetRole: string;
  currentRole?: string;
  overview: string;
  milestones: DevelopmentMilestone[];
  coreSkills: string[];
  recommendedCertifications: string[];
  confidenceScore: number;
  sources: SearchCitation[];
}

export interface TrainingRecommendationsDto {
  employeeId?: string;
  departmentId?: string;
  targetSkill?: string;
}

export interface TrainingRecommendationItem {
  courseId?: string;
  courseTitle: string;
  category: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  expectedOutcome: string;
  targetSkills: string[];
  estimatedHours: number;
}

export interface TrainingRecommendationResponse {
  recommendations: TrainingRecommendationItem[];
  rationale: string;
  confidenceScore: number;
  sources: SearchCitation[];
}

export interface CopilotFeedbackDto {
  messageId: string;
  rating: number;
  comments?: string;
}

export interface AutoSuggestionItem {
  prompt: string;
  category: string;
  intent: CopilotIntentType;
}
