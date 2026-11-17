import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requireAnyPermission, requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { resourcesController } from './resources.controller';
import {
  capacityQuerySchema,
  createResourceAllocationSchema,
  deleteAllocationSchema,
  listAllocationsSchema,
  matchSkillsSchema,
} from './resources.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.WORKFORCE)
);

router.get(
  '/allocations',
  requireAnyPermission(SystemPermission.RESOURCE_READ, SystemPermission.RESOURCE_MANAGE),
  validateRequest(listAllocationsSchema),
  asyncHandler(resourcesController.listAllocations)
);

router.post(
  '/allocations',
  requirePermissions(SystemPermission.RESOURCE_MANAGE),
  validateRequest(createResourceAllocationSchema),
  asyncHandler(resourcesController.createAllocation)
);

router.delete(
  '/allocations/:id',
  requirePermissions(SystemPermission.RESOURCE_MANAGE),
  validateRequest(deleteAllocationSchema),
  asyncHandler(resourcesController.deallocate)
);

router.get(
  '/capacity',
  requireAnyPermission(SystemPermission.RESOURCE_READ, SystemPermission.RESOURCE_MANAGE),
  validateRequest(capacityQuerySchema),
  asyncHandler(resourcesController.getCapacity)
);

router.get(
  '/bench',
  requireAnyPermission(SystemPermission.RESOURCE_READ, SystemPermission.RESOURCE_MANAGE),
  asyncHandler(resourcesController.getBench)
);

router.post(
  '/match-skills',
  requireAnyPermission(SystemPermission.RESOURCE_READ, SystemPermission.RESOURCE_MANAGE),
  validateRequest(matchSkillsSchema),
  asyncHandler(resourcesController.matchSkills)
);

router.get(
  '/utilization',
  requireAnyPermission(SystemPermission.RESOURCE_READ, SystemPermission.RESOURCE_MANAGE),
  asyncHandler(resourcesController.getUtilization)
);

export const resourcesRoutes = router;
