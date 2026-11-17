import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requireAnyPermission, requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { projectsController } from './projects.controller';
import {
  addProjectMemberSchema,
  addProjectMilestoneSchema,
  createProjectSchema,
  getProjectByIdSchema,
  listProjectsSchema,
  updateProjectSchema,
} from './projects.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.WORKFORCE)
);

router.get(
  '/delivery-dashboard',
  requireAnyPermission(SystemPermission.PROJECT_READ, SystemPermission.PROJECT_MANAGE),
  asyncHandler(projectsController.getDeliveryDashboard)
);

router.get(
  '/',
  requireAnyPermission(SystemPermission.PROJECT_READ, SystemPermission.PROJECT_MANAGE),
  validateRequest(listProjectsSchema),
  asyncHandler(projectsController.list)
);

router.post(
  '/',
  requirePermissions(SystemPermission.PROJECT_MANAGE),
  validateRequest(createProjectSchema),
  asyncHandler(projectsController.create)
);

router.get(
  '/:id',
  requireAnyPermission(SystemPermission.PROJECT_READ, SystemPermission.PROJECT_MANAGE),
  validateRequest(getProjectByIdSchema),
  asyncHandler(projectsController.getById)
);

router.patch(
  '/:id',
  requirePermissions(SystemPermission.PROJECT_MANAGE),
  validateRequest(updateProjectSchema),
  asyncHandler(projectsController.update)
);

router.post(
  '/:id/members',
  requirePermissions(SystemPermission.PROJECT_MANAGE),
  validateRequest(addProjectMemberSchema),
  asyncHandler(projectsController.addMember)
);

router.post(
  '/:id/milestones',
  requirePermissions(SystemPermission.PROJECT_MANAGE),
  validateRequest(addProjectMilestoneSchema),
  asyncHandler(projectsController.addMilestone)
);

router.get(
  '/:id/dashboard',
  requireAnyPermission(SystemPermission.PROJECT_READ, SystemPermission.PROJECT_MANAGE),
  validateRequest(getProjectByIdSchema),
  asyncHandler(projectsController.getProjectDashboard)
);

router.get(
  '/:id/health',
  requireAnyPermission(SystemPermission.PROJECT_READ, SystemPermission.PROJECT_MANAGE),
  validateRequest(getProjectByIdSchema),
  asyncHandler(projectsController.getHealth)
);

export const projectsRoutes = router;
