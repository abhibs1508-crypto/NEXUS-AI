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
import { salaryComponentsController } from './salary-components.controller';
import {
  createSalaryComponentSchema,
  listSalaryComponentsQuerySchema,
  salaryComponentIdParamSchema,
  updateSalaryComponentSchema,
} from './salary-components.validation';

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
    SystemPermission.SALARY_READ,
    SystemPermission.SALARY_MANAGE,
    SystemPermission.PAYROLL_READ
  ),
  validateRequest(listSalaryComponentsQuerySchema),
  asyncHandler(salaryComponentsController.listComponents)
);

router.post(
  '/',
  requirePermissions(SystemPermission.SALARY_MANAGE),
  validateRequest(createSalaryComponentSchema),
  asyncHandler(salaryComponentsController.createComponent)
);

router.patch(
  '/:id',
  requirePermissions(SystemPermission.SALARY_MANAGE),
  validateRequest(updateSalaryComponentSchema),
  asyncHandler(salaryComponentsController.updateComponent)
);

router.delete(
  '/:id',
  requirePermissions(SystemPermission.SALARY_MANAGE),
  validateRequest(salaryComponentIdParamSchema),
  asyncHandler(salaryComponentsController.deleteComponent)
);

export const salaryComponentsRoutes = router;
