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
import { employeeSalaryController } from './employee-salary.controller';
import {
  assignEmployeeSalarySchema,
  employeeIdParamSchema,
  reviseEmployeeSalarySchema,
} from './employee-salary.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.PAYROLL)
);

router.post(
  '/',
  requirePermissions(SystemPermission.SALARY_MANAGE),
  validateRequest(assignEmployeeSalarySchema),
  asyncHandler(employeeSalaryController.assignSalary)
);

router.get(
  '/:employeeId',
  requireAnyPermission(
    SystemPermission.SALARY_READ,
    SystemPermission.SALARY_MANAGE,
    SystemPermission.PAYROLL_READ
  ),
  validateRequest(employeeIdParamSchema),
  asyncHandler(employeeSalaryController.getEmployeeSalary)
);

router.patch(
  '/:employeeId',
  requirePermissions(SystemPermission.SALARY_MANAGE),
  validateRequest(reviseEmployeeSalarySchema),
  asyncHandler(employeeSalaryController.reviseSalary)
);

export const employeeSalaryRoutes = router;
