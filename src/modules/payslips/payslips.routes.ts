import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requireAnyPermission } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { payslipsController } from './payslips.controller';
import {
  listPayslipsQuerySchema,
  payslipIdParamSchema,
} from './payslips.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.PAYROLL)
);

router.get(
  '/me',
  requireAnyPermission(
    SystemPermission.SALARY_READ,
    SystemPermission.PAYROLL_READ,
    SystemPermission.EMPLOYEE_READ
  ),
  validateRequest(listPayslipsQuerySchema),
  asyncHandler(payslipsController.getMyPayslips)
);

router.get(
  '/:id',
  requireAnyPermission(
    SystemPermission.SALARY_READ,
    SystemPermission.PAYROLL_READ,
    SystemPermission.EMPLOYEE_READ
  ),
  validateRequest(payslipIdParamSchema),
  asyncHandler(payslipsController.getPayslipById)
);

router.get(
  '/:id/download',
  requireAnyPermission(
    SystemPermission.PAYROLL_EXPORT,
    SystemPermission.PAYROLL_READ,
    SystemPermission.SALARY_READ,
    SystemPermission.EMPLOYEE_READ
  ),
  validateRequest(payslipIdParamSchema),
  asyncHandler(payslipsController.downloadPayslip)
);

export const payslipsRoutes = router;
