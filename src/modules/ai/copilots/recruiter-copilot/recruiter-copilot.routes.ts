import { Router } from 'express';
import { authenticate } from '../../../../middleware/auth.middleware';
import { enforceTenantIsolation } from '../../../../middleware/tenant.middleware';
import { requireFeature } from '../../../../middleware/feature-flag.middleware';
import { requirePermissions } from '../../../../middleware/rbac.middleware';
import { validateRequest } from '../../../../validation/validate.middleware';
import { FeatureFlagKey } from '../../../features/features.constants';
import { SystemPermission } from '../../../../core/rbac/rbac.constants';
import { asyncHandler } from '../../../../core/utils/async-handler';
import { RecruiterCopilotController } from './recruiter-copilot.controller';
import {
  recruiterChatRequestSchema,
  resumeSummaryRequestSchema,
  candidateMatchRequestSchema,
  interviewQuestionsRequestSchema,
  candidateComparisonRequestSchema,
  hiringRecommendationRequestSchema,
  recruiterFeedbackRequestSchema,
} from './recruiter-copilot.validation';

export const recruiterCopilotRouter = Router();
const controller = new RecruiterCopilotController();

// Global guards: Authentication, Tenant Isolation, and Dual Feature Flags
recruiterCopilotRouter.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.AI_WORKFORCE_INTELLIGENCE)
);

// 1. Recruiter Copilot Interactive Chat
recruiterCopilotRouter.post(
  '/chat',
  requirePermissions(SystemPermission.AI_RECRUITER_CHAT),
  validateRequest(recruiterChatRequestSchema),
  asyncHandler(controller.chat)
);

// 2. Resume Intelligence & Candidate Summary
recruiterCopilotRouter.post(
  '/resume-summary',
  requirePermissions(SystemPermission.AI_RECRUITER_ANALYZE),
  validateRequest(resumeSummaryRequestSchema),
  asyncHandler(controller.getResumeSummary)
);

// 3. Candidate-Job Matching & Fit Scoring
recruiterCopilotRouter.post(
  '/match-candidate',
  requirePermissions(SystemPermission.AI_RECRUITER_MATCH),
  validateRequest(candidateMatchRequestSchema),
  asyncHandler(controller.matchCandidate)
);

// 4. Interview Question Generator
recruiterCopilotRouter.post(
  '/interview-questions',
  requirePermissions(SystemPermission.AI_RECRUITER_CHAT),
  validateRequest(interviewQuestionsRequestSchema),
  asyncHandler(controller.generateInterviewQuestions)
);

// 5. Candidate Comparison
recruiterCopilotRouter.post(
  '/candidate-comparison',
  requirePermissions(SystemPermission.AI_RECRUITER_COMPARE),
  validateRequest(candidateComparisonRequestSchema),
  asyncHandler(controller.compareCandidates)
);

// 6. Explainable Hiring Recommendation
recruiterCopilotRouter.post(
  '/hiring-recommendation',
  requirePermissions(SystemPermission.AI_RECRUITER_MATCH),
  validateRequest(hiringRecommendationRequestSchema),
  asyncHandler(controller.getHiringRecommendation)
);

// 7. Conversation History
recruiterCopilotRouter.get(
  '/history',
  requirePermissions(SystemPermission.AI_RECRUITER_CHAT),
  asyncHandler(controller.getHistory)
);

// 8. Auto Suggestions
recruiterCopilotRouter.get(
  '/suggestions',
  requirePermissions(SystemPermission.AI_RECRUITER_CHAT),
  asyncHandler(controller.getSuggestions)
);

// 9. Feedback Submission
recruiterCopilotRouter.post(
  '/feedback',
  requirePermissions(SystemPermission.AI_RECRUITER_CHAT),
  validateRequest(recruiterFeedbackRequestSchema),
  asyncHandler(controller.submitFeedback)
);
