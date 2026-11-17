import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requireAnyPermission, requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { skillsIntelligenceController } from './skills-intelligence.controller';
import {
  evaluatePromotionReadinessSchema,
  evaluateSkillGapSchema,
  getEmployeeSkillGapSchema,
  getLearningRecommendationsSchema,
} from './skills-intelligence.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.LEARNING)
);

// Evaluate skill gap
router.post(
  '/evaluate',
  requirePermissions(SystemPermission.SKILLS_INTELLIGENCE_MANAGE),
  validateRequest(evaluateSkillGapSchema),
  asyncHandler(skillsIntelligenceController.evaluateGap)
);

router.post(
  '/gap-analysis',
  requirePermissions(SystemPermission.SKILLS_INTELLIGENCE_MANAGE),
  validateRequest(evaluateSkillGapSchema),
  asyncHandler(skillsIntelligenceController.evaluateGap)
);

// Get employee skill gap profile
router.get(
  '/gaps/:employeeId',
  requireAnyPermission(SystemPermission.SKILLS_INTELLIGENCE_READ, SystemPermission.SKILLS_INTELLIGENCE_MANAGE),
  validateRequest(getEmployeeSkillGapSchema),
  asyncHandler(skillsIntelligenceController.getGapProfile)
);

router.get(
  '/profiles/:employeeId',
  requireAnyPermission(SystemPermission.SKILLS_INTELLIGENCE_READ, SystemPermission.SKILLS_INTELLIGENCE_MANAGE),
  validateRequest(getEmployeeSkillGapSchema),
  asyncHandler(skillsIntelligenceController.getGapProfile)
);

// Get learning recommendations
router.get(
  '/recommendations/:employeeId',
  requireAnyPermission(SystemPermission.LEARNING_READ, SystemPermission.LEARNING_MANAGE),
  validateRequest(getLearningRecommendationsSchema),
  asyncHandler(skillsIntelligenceController.getRecommendations)
);

// Evaluate promotion readiness
router.post(
  '/promotion-readiness/:employeeId',
  requireAnyPermission(SystemPermission.SKILLS_INTELLIGENCE_READ, SystemPermission.LEADERSHIP_MANAGE),
  validateRequest(evaluatePromotionReadinessSchema),
  asyncHandler(skillsIntelligenceController.evaluatePromotionReadiness)
);

router.get(
  '/promotion-readiness/:employeeId',
  requireAnyPermission(SystemPermission.SKILLS_INTELLIGENCE_READ, SystemPermission.LEADERSHIP_MANAGE),
  validateRequest(evaluatePromotionReadinessSchema),
  asyncHandler(skillsIntelligenceController.evaluatePromotionReadiness)
);

export const skillsIntelligenceRoutes = router;
