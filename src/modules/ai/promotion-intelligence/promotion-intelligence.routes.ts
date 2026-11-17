import { Router } from 'express';
import { authenticate } from '../../../middleware/auth.middleware';
import { enforceTenantIsolation } from '../../../middleware/tenant.middleware';
import { requireFeature } from '../../../middleware/feature-flag.middleware';
import { requirePermissions } from '../../../middleware/rbac.middleware';
import { validateRequest } from '../../../validation/validate.middleware';
import { FeatureFlagKey } from '../../features/features.constants';
import { SystemPermission } from '../../../core/rbac/rbac.constants';
import { asyncHandler } from '../../../core/utils/async-handler';
import { PromotionIntelligenceController } from './promotion-intelligence.controller';
import {
  promotionAssessRequestSchema,
  careerPathRequestSchema,
  internalMobilityRequestSchema,
  successionRequestSchema,
  leadershipReadinessRequestSchema,
  promotionFeedbackRequestSchema,
} from './promotion-intelligence.validation';

export const promotionIntelligenceRouter = Router();
const controller = new PromotionIntelligenceController();

// Global guards: Authentication, Tenant Isolation, and Dual Feature Flags
promotionIntelligenceRouter.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.AI_WORKFORCE_INTELLIGENCE)
);

// 1. Multi-Module Promotion Readiness Assessment
promotionIntelligenceRouter.post(
  '/assess',
  requirePermissions(SystemPermission.AI_PROMOTION_ASSESS),
  validateRequest(promotionAssessRequestSchema),
  asyncHandler(controller.assessPromotionReadiness)
);

// 2. Latest Promotion Assessment by Employee
promotionIntelligenceRouter.get(
  '/employee/:id',
  requirePermissions(SystemPermission.AI_PROMOTION_READ),
  asyncHandler(controller.getLatestEmployeeAssessment)
);

// 3. Career Path & Growth Progression
promotionIntelligenceRouter.post(
  '/career-path',
  requirePermissions(SystemPermission.AI_PROMOTION_ASSESS),
  validateRequest(careerPathRequestSchema),
  asyncHandler(controller.generateCareerPath)
);

// 4. Internal Mobility Recommendation
promotionIntelligenceRouter.post(
  '/internal-mobility',
  requirePermissions(SystemPermission.AI_PROMOTION_ASSESS),
  validateRequest(internalMobilityRequestSchema),
  asyncHandler(controller.evaluateInternalMobility)
);

// 5. Succession Planning & Leadership Bench Strength
promotionIntelligenceRouter.post(
  '/succession',
  requirePermissions(SystemPermission.AI_PROMOTION_ANALYTICS),
  validateRequest(successionRequestSchema),
  asyncHandler(controller.evaluateSuccessionPlanning)
);

// 6. Leadership Readiness Evaluation
promotionIntelligenceRouter.post(
  '/leadership-readiness',
  requirePermissions(SystemPermission.AI_PROMOTION_ASSESS),
  validateRequest(leadershipReadinessRequestSchema),
  asyncHandler(controller.evaluateLeadershipReadiness)
);

// 7. Promotion Assessment History
promotionIntelligenceRouter.get(
  '/history',
  requirePermissions(SystemPermission.AI_PROMOTION_READ),
  asyncHandler(controller.getAssessmentHistory)
);

// 8. Assessment Feedback Submission
promotionIntelligenceRouter.post(
  '/feedback',
  requirePermissions(SystemPermission.AI_PROMOTION_READ),
  validateRequest(promotionFeedbackRequestSchema),
  asyncHandler(controller.submitFeedback)
);
