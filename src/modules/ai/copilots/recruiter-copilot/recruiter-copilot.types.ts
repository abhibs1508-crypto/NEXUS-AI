import { SearchCitation } from '../../ai-shared/ai.types';
import { AiConversationStatus, AiMessageRole } from '../hr-copilot/hr-copilot.types';

export { AiConversationStatus, AiMessageRole };

// ==========================================
// ENUMS & CONSTANTS
// ==========================================

export enum RecruiterIntent {
  RESUME_SUMMARY = 'RESUME_SUMMARY',
  CANDIDATE_MATCHING = 'CANDIDATE_MATCHING',
  INTERVIEW_QUESTIONS = 'INTERVIEW_QUESTIONS',
  HIRING_RECOMMENDATION = 'HIRING_RECOMMENDATION',
  SKILL_GAP_ANALYSIS = 'SKILL_GAP_ANALYSIS',
  CANDIDATE_COMPARISON = 'CANDIDATE_COMPARISON',
  RECRUITMENT_ANALYTICS = 'RECRUITMENT_ANALYTICS',
  UNKNOWN = 'UNKNOWN',
}

export type RecruiterIntentType = keyof typeof RecruiterIntent;

export enum AiHiringRecommendationType {
  STRONG_HIRE = 'STRONG_HIRE',
  HIRE = 'HIRE',
  CONSIDER = 'CONSIDER',
  REJECT = 'REJECT',
}

// ==========================================
// DTOs (REQUESTS)
// ==========================================

export interface RecruiterChatDto {
  query: string;
  conversationId?: string;
  candidateId?: string;
  requisitionId?: string;
  targetCollection?: string;
  maxTokens?: number;
}

export interface ResumeSummaryDto {
  candidateId: string;
  resumeText?: string;
  detailLevel?: 'SUMMARY' | 'IN_DEPTH';
}

export interface CandidateMatchDto {
  candidateId: string;
  requisitionId: string;
}

export interface InterviewQuestionsDto {
  candidateId: string;
  requisitionId?: string;
  roundType?: 'TECHNICAL' | 'BEHAVIORAL' | 'MANAGERIAL' | 'EXECUTIVE';
  focusSkillGaps?: boolean;
}

export interface CandidateComparisonDto {
  candidateIds: string[];
  requisitionId?: string;
}

export interface HiringRecommendationDto {
  candidateId: string;
  requisitionId: string;
}

export interface RecruiterFeedbackDto {
  messageId: string;
  rating: number;
  comments?: string;
}

// ==========================================
// RESPONSE SCHEMAS
// ==========================================

export interface RecruiterChatResponse {
  conversationId: string;
  messageId: string;
  answer: string;
  intent: RecruiterIntent;
  confidenceScore: number;
  sources: SearchCitation[];
  retrievedReferences: string[];
  latencyMs: number;
  model: string;
}

export interface ExtractedSkill {
  name: string;
  category: 'TECHNICAL' | 'SOFT' | 'DOMAIN' | 'TOOL';
  proficiency?: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT';
  yearsOfExperience?: number;
}

export interface ExperienceItem {
  company: string;
  title: string;
  durationMonths?: number;
  highlights: string[];
}

export interface CandidateSummaryResponse {
  candidateId: string;
  fullName: string;
  headline?: string;
  experienceYears: number;
  currentCompany?: string;
  currentTitle?: string;
  executiveSummary: string;
  skills: ExtractedSkill[];
  experienceBreakdown: ExperienceItem[];
  certifications: string[];
  education: string[];
  strengths: string[];
  weaknesses: string[];
  sources: SearchCitation[];
  confidenceScore: number;
}

export interface CandidateMatchResponse {
  candidateId: string;
  candidateName: string;
  requisitionId: string;
  requisitionTitle: string;
  matchScore: number; // 0 - 100
  skillMatchScore: number; // 0 - 100
  experienceMatchScore: number; // 0 - 100
  certificationMatchScore: number; // 0 - 100
  matchedSkills: string[];
  missingSkills: string[];
  recommendation: AiHiringRecommendationType;
  rationale: string;
  sources: SearchCitation[];
  confidenceScore: number;
}

export interface InterviewQuestionItem {
  id: string;
  category: 'TECHNICAL' | 'BEHAVIORAL' | 'SCENARIO' | 'LEADERSHIP' | 'ROLE_SPECIFIC';
  question: string;
  targetCompetency: string;
  expectedAnswerNotes: string;
  rubricCriteria: string[];
}

export interface InterviewQuestionSetResponse {
  candidateId: string;
  candidateName: string;
  requisitionId?: string;
  requisitionTitle?: string;
  technicalQuestions: InterviewQuestionItem[];
  behavioralQuestions: InterviewQuestionItem[];
  scenarioQuestions: InterviewQuestionItem[];
  leadershipQuestions: InterviewQuestionItem[];
  roleSpecificQuestions: InterviewQuestionItem[];
  focusAreas: string[];
  confidenceScore: number;
  sources: SearchCitation[];
}

export interface CandidateComparisonItem {
  candidateId: string;
  candidateName: string;
  currentTitle?: string;
  experienceYears: number;
  matchScore?: number;
  strengths: string[];
  weaknesses: string[];
  keyDifferentiators: string[];
}

export interface CandidateComparisonResponse {
  candidates: CandidateComparisonItem[];
  requisitionId?: string;
  requisitionTitle?: string;
  skillComparison: {
    skill: string;
    candidateRatings: Record<string, string>;
  }[];
  strengthMatrix: Record<string, string[]>;
  weaknessMatrix: Record<string, string[]>;
  recommendedCandidateId?: string;
  recommendedCandidateName?: string;
  summary: string;
  confidenceScore: number;
  sources: SearchCitation[];
}

export interface HiringRecommendationResponse {
  candidateId: string;
  candidateName: string;
  requisitionId: string;
  requisitionTitle: string;
  recommendation: AiHiringRecommendationType;
  confidenceScore: number;
  reasoning: string;
  scorecard: {
    skillsScore: number;
    experienceScore: number;
    interviewRating: number;
    cultureFitScore: number;
    overallWeightedScore: number;
  };
  riskFactors: string[];
  nextSteps: string[];
  sources: SearchCitation[];
}

export interface RecruiterSuggestionItem {
  prompt: string;
  category: 'Resume Analysis' | 'Talent Matching' | 'Interview Intelligence' | 'Hiring Assessment' | 'Pipeline Analytics';
  intent: RecruiterIntent;
}
