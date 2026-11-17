import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import {
  requireAnyPermission,
  requirePermissions,
} from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { payrollCyclesController } from './payroll-cycles.controller';
import {
  createPayrollCycleSchema,
  listPayrollCyclesQuerySchema,
  payrollCycleIdParamSchema,
  updatePayrollCycleSchema,
} from './payroll-cycles.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.PAYROLL)
);

router.get(
  '/',
  requireAnyPermission(
    SystemPermission.PAYROLL_READ,
    SystemPermission.PAYROLL_MANAGE,
    SystemPermission.PAYROLL_PROCESS
  ),
  validateRequest(listPayrollCyclesQuerySchema),
  asyncHandler(payrollCyclesController.listCycles)
);

router.post(
  '/',
  requirePermissions(SystemPermission.PAYROLL_MANAGE),
  validateRequest(createPayrollCycleSchema),
  asyncHandler(payrollCyclesController.createCycle)
);

router.get(
  '/:id',
  requireAnyPermission(
    SystemPermission.PAYROLL_READ,
    SystemPermission.PAYROLL_MANAGE,
    SystemPermission.PAYROLL_PROCESS
  ),
  validateRequest(payrollCycleIdParamSchema),
  asyncHandler(payrollCyclesController.getCycleById)
);

router.patch(
  '/:id',
  requirePermissions(SystemPermission.PAYROLL_MANAGE),
  validateRequest(updatePayrollCycleSchema),
  asyncHandler(payrollCyclesController.updateCycle)
);

export const payrollCyclesRoutes = router;
