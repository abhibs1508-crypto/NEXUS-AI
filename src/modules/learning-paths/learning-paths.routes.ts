import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requireAnyPermission, requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { learningPathsController } from './learning-paths.controller';
import {
  addLearningPathStepSchema,
  createLearningPathSchema,
  enrollLearningPathSchema,
  getLearningPathByIdSchema,
  listLearningPathsSchema,
  updateLearningPathSchema,
} from './learning-paths.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.LEARNING)
);

router.get(
  '/',
  requireAnyPermission(SystemPermission.LEARNING_READ, SystemPermission.LEARNING_MANAGE),
  validateRequest(listLearningPathsSchema),
  asyncHandler(learningPathsController.list)
);

router.post(
  '/',
  requirePermissions(SystemPermission.LEARNING_MANAGE),
  validateRequest(createLearningPathSchema),
  asyncHandler(learningPathsController.create)
);

router.get(
  '/:id',
  requireAnyPermission(SystemPermission.LEARNING_READ, SystemPermission.LEARNING_MANAGE),
  validateRequest(getLearningPathByIdSchema),
  asyncHandler(learningPathsController.getById)
);

router.patch(
  '/:id',
  requirePermissions(SystemPermission.LEARNING_MANAGE),
  validateRequest(updateLearningPathSchema),
  asyncHandler(learningPathsController.update)
);

router.post(
  '/:id/steps',
  requirePermissions(SystemPermission.LEARNING_MANAGE),
  validateRequest(addLearningPathStepSchema),
  asyncHandler(learningPathsController.addStep)
);

router.post(
  '/:id/enroll',
  requireAnyPermission(SystemPermission.LEARNING_READ, SystemPermission.LEARNING_MANAGE),
  validateRequest(enrollLearningPathSchema),
  asyncHandler(learningPathsController.enroll)
);

export const learningPathsRoutes = router;
