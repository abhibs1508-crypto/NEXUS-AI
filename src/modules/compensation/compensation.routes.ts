import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requireAnyPermission } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { compensationController } from './compensation.controller';
import { incrementSimulatorQuerySchema } from './compensation.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.PAYROLL)
);

router.get(
  '/dashboard',
  requireAnyPermission(
    SystemPermission.COMPENSATION_READ,
    SystemPermission.COMPENSATION_MANAGE,
    SystemPermission.PAYROLL_READ
  ),
  asyncHandler(compensationController.getDashboard)
);

router.get(
  '/benchmark',
  requireAnyPermission(
    SystemPermission.COMPENSATION_READ,
    SystemPermission.COMPENSATION_MANAGE,
    SystemPermission.PAYROLL_READ
  ),
  asyncHandler(compensationController.getBenchmark)
);

router.get(
  '/increment-simulator',
  requireAnyPermission(
    SystemPermission.COMPENSATION_READ,
    SystemPermission.COMPENSATION_MANAGE
  ),
  validateRequest(incrementSimulatorQuerySchema),
  asyncHandler(compensationController.simulateIncrement)
);

export const compensationRoutes = router;
