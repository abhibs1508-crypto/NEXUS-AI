import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requireAnyPermission, requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { goalsController } from './goals.controller';
import {
  createGoalSchema,
  getGoalByIdSchema,
  listGoalsQuerySchema,
  updateGoalProgressSchema,
  updateGoalSchema,
} from './goals.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.PERFORMANCE)
);

router.post(
  '/',
  requirePermissions(SystemPermission.GOAL_MANAGE),
  validateRequest(createGoalSchema),
  asyncHandler(goalsController.createGoal)
);

router.get(
  '/',
  requireAnyPermission(SystemPermission.GOAL_READ, SystemPermission.GOAL_MANAGE),
  validateRequest(listGoalsQuerySchema),
  asyncHandler(goalsController.listGoals)
);

router.get(
  '/:id',
  requireAnyPermission(SystemPermission.GOAL_READ, SystemPermission.GOAL_MANAGE),
  validateRequest(getGoalByIdSchema),
  asyncHandler(goalsController.getGoalById)
);

router.patch(
  '/:id',
  requirePermissions(SystemPermission.GOAL_MANAGE),
  validateRequest(updateGoalSchema),
  asyncHandler(goalsController.updateGoal)
);

router.post(
  '/:id/progress',
  requireAnyPermission(SystemPermission.GOAL_READ, SystemPermission.GOAL_MANAGE),
  validateRequest(updateGoalProgressSchema),
  asyncHandler(goalsController.updateGoalProgress)
);

export const goalsRoutes = router;
