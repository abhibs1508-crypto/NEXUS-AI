import { Router } from 'express';
import { authenticate } from '../../../../middleware/auth.middleware';
import { enforceTenantIsolation } from '../../../../middleware/tenant.middleware';
import { requireFeature } from '../../../../middleware/feature-flag.middleware';
import { requirePermissions } from '../../../../middleware/rbac.middleware';
import { validateRequest } from '../../../../validation/validate.middleware';
import { FeatureFlagKey } from '../../../features/features.constants';
import { SystemPermission } from '../../../../core/rbac/rbac.constants';
import { asyncHandler } from '../../../../core/utils/async-handler';
import { HrCopilotController } from './hr-copilot.controller';
import {
  chatRequestSchema,
  employeeSummaryRequestSchema,
  developmentPlanRequestSchema,
  trainingRecRequestSchema,
  feedbackRequestSchema,
} from './hr-copilot.validation';

export const hrCopilotRouter = Router();
const controller = new HrCopilotController();

// Global guards: Authentication, Tenant Isolation, and Dual Feature Flags
hrCopilotRouter.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.AI_WORKFORCE_INTELLIGENCE)
);

// 1. Interactive Chat
hrCopilotRouter.post(
  '/chat',
  requirePermissions(SystemPermission.AI_COPILOT_CHAT),
  validateRequest(chatRequestSchema),
  asyncHandler(controller.chat)
);

// 2. Employee Summary
hrCopilotRouter.post(
  '/employee-summary',
  requirePermissions(SystemPermission.AI_COPILOT_CHAT),
  validateRequest(employeeSummaryRequestSchema),
  asyncHandler(controller.getEmployeeSummary)
);

// 3. Development Plan Generator
hrCopilotRouter.post(
  '/development-plan',
  requirePermissions(SystemPermission.AI_COPILOT_CHAT),
  validateRequest(developmentPlanRequestSchema),
  asyncHandler(controller.getDevelopmentPlan)
);

// 4. Training Recommendations
hrCopilotRouter.post(
  '/training-recommendations',
  requirePermissions(SystemPermission.AI_COPILOT_CHAT),
  validateRequest(trainingRecRequestSchema),
  asyncHandler(controller.getTrainingRecommendations)
);

// 5. Conversation History
hrCopilotRouter.get(
  '/history',
  requirePermissions(SystemPermission.AI_COPILOT_HISTORY),
  asyncHandler(controller.getHistory)
);

// 6. Auto Suggestions
hrCopilotRouter.get(
  '/suggestions',
  requirePermissions(SystemPermission.AI_COPILOT_CHAT),
  asyncHandler(controller.getSuggestions)
);

// 7. Feedback Submission
hrCopilotRouter.post(
  '/feedback',
  requirePermissions(SystemPermission.AI_COPILOT_FEEDBACK),
  validateRequest(feedbackRequestSchema),
  asyncHandler(controller.submitFeedback)
);
