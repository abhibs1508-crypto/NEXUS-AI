import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requireAnyPermission } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { payrollController } from './payroll.controller';
import {
  listPayrollRunsQuerySchema,
  payrollCycleActionSchema,
  payrollRunIdParamSchema,
} from './payroll.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.PAYROLL)
);

router.post(
  '/preview',
  requireAnyPermission(
    SystemPermission.PAYROLL_PROCESS,
    SystemPermission.PAYROLL_MANAGE
  ),
  validateRequest(payrollCycleActionSchema),
  asyncHandler(payrollController.previewPayroll)
);

router.post(
  '/process',
  requireAnyPermission(
    SystemPermission.PAYROLL_PROCESS,
    SystemPermission.PAYROLL_MANAGE
  ),
  validateRequest(payrollCycleActionSchema),
  asyncHandler(payrollController.processPayroll)
);

router.post(
  '/lock',
  requireAnyPermission(
    SystemPermission.PAYROLL_LOCK,
    SystemPermission.PAYROLL_MANAGE
  ),
  validateRequest(payrollCycleActionSchema),
  asyncHandler(payrollController.lockPayroll)
);

router.get(
  '/',
  requireAnyPermission(
    SystemPermission.PAYROLL_READ,
    SystemPermission.PAYROLL_MANAGE,
    SystemPermission.PAYROLL_PROCESS
  ),
  validateRequest(listPayrollRunsQuerySchema),
  asyncHandler(payrollController.listRuns)
);

router.get(
  '/:id',
  requireAnyPermission(
    SystemPermission.PAYROLL_READ,
    SystemPermission.PAYROLL_MANAGE,
    SystemPermission.PAYROLL_PROCESS
  ),
  validateRequest(payrollRunIdParamSchema),
  asyncHandler(payrollController.getRunById)
);

export const payrollRoutes = router;
