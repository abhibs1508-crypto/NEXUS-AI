import { Router } from 'express';
import { authenticate } from '../../../../middleware/auth.middleware';
import { enforceTenantIsolation } from '../../../../middleware/tenant.middleware';
import { requireFeature } from '../../../../middleware/feature-flag.middleware';
import { requirePermissions } from '../../../../middleware/rbac.middleware';
import { validateRequest } from '../../../../validation/validate.middleware';
import { FeatureFlagKey } from '../../../features/features.constants';
import { SystemPermission } from '../../../../core/rbac/rbac.constants';
import { asyncHandler } from '../../../../core/utils/async-handler';
import { ExecutiveCopilotController } from './executive-copilot.controller';
import {
  executiveChatRequestSchema,
  organizationHealthRequestSchema,
  workforceRiskRequestSchema,
  talentGapRequestSchema,
  successionExecutiveRequestSchema,
  promotionPipelineRequestSchema,
  workforceStrategyRequestSchema,
  executiveFeedbackRequestSchema,
} from './executive-copilot.validation';

export const executiveCopilotRouter = Router();
const controller = new ExecutiveCopilotController();

// Global guards: Authentication, Tenant Isolation, and Dual Feature Flags
executiveCopilotRouter.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.AI_WORKFORCE_INTELLIGENCE)
);

// 1. Executive Conversational Chat & Intent Routing
executiveCopilotRouter.post(
  '/chat',
  requirePermissions(SystemPermission.AI_EXECUTIVE_READ),
  validateRequest(executiveChatRequestSchema),
  asyncHandler(controller.chat)
);

// 2. Real-Time Executive Dashboard Metrics
executiveCopilotRouter.get(
  '/dashboard',
  requirePermissions(SystemPermission.AI_EXECUTIVE_ANALYTICS),
  asyncHandler(controller.getDashboard)
);

// 3. Organization Health Diagnostics
executiveCopilotRouter.post(
  ['/organization-health', '/health'],
  requirePermissions(SystemPermission.AI_EXECUTIVE_ANALYTICS),
  validateRequest(organizationHealthRequestSchema),
  asyncHandler(controller.getOrganizationHealth)
);

// 4. Workforce Risk & Exposure Evaluation
executiveCopilotRouter.post(
  ['/workforce-risk', '/risk'],
  requirePermissions(SystemPermission.AI_EXECUTIVE_ANALYTICS),
  validateRequest(workforceRiskRequestSchema),
  asyncHandler(controller.getWorkforceRisk)
);

// 5. Talent Gap & Competency Architecture Analysis
executiveCopilotRouter.post(
  '/talent-gap',
  requirePermissions(SystemPermission.AI_EXECUTIVE_ANALYTICS),
  validateRequest(talentGapRequestSchema),
  asyncHandler(controller.getTalentGap)
);

// 6. Executive Succession & Continuity Analysis
executiveCopilotRouter.post(
  '/succession',
  requirePermissions(SystemPermission.AI_EXECUTIVE_ANALYTICS),
  validateRequest(successionExecutiveRequestSchema),
  asyncHandler(controller.getSuccession)
);
executiveCopilotRouter.get(
  '/succession',
  requirePermissions(SystemPermission.AI_EXECUTIVE_ANALYTICS),
  asyncHandler(controller.getSuccession)
);

// 7. Promotion Pipeline Forecast
executiveCopilotRouter.post(
  '/promotion-pipeline',
  requirePermissions(SystemPermission.AI_EXECUTIVE_ANALYTICS),
  validateRequest(promotionPipelineRequestSchema),
  asyncHandler(controller.getPromotionPipeline)
);
executiveCopilotRouter.get(
  '/promotion-pipeline',
  requirePermissions(SystemPermission.AI_EXECUTIVE_ANALYTICS),
  asyncHandler(controller.getPromotionPipeline)
);

// 8. Strategic Workforce Recommendations
executiveCopilotRouter.post(
  '/strategy',
  requirePermissions(SystemPermission.AI_EXECUTIVE_STRATEGY),
  validateRequest(workforceStrategyRequestSchema),
  asyncHandler(controller.getStrategy)
);

// 9. Executive Inquiry History
executiveCopilotRouter.get(
  '/history',
  requirePermissions(SystemPermission.AI_EXECUTIVE_READ),
  asyncHandler(controller.getHistory)
);

// 10. Executive Copilot Feedback
executiveCopilotRouter.post(
  ['/feedback', '/queries/:queryId/feedback'],
  requirePermissions(SystemPermission.AI_EXECUTIVE_READ),
  validateRequest(executiveFeedbackRequestSchema),
  asyncHandler(controller.submitFeedback)
);
