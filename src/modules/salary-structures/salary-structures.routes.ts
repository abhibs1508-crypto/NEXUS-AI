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
import { salaryStructuresController } from './salary-structures.controller';
import {
  createSalaryStructureSchema,
  listSalaryStructuresQuerySchema,
  salaryStructureIdParamSchema,
  updateSalaryStructureSchema,
} from './salary-structures.validation';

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
  validateRequest(listSalaryStructuresQuerySchema),
  asyncHandler(salaryStructuresController.listStructures)
);

router.post(
  '/',
  requirePermissions(SystemPermission.SALARY_MANAGE),
  validateRequest(createSalaryStructureSchema),
  asyncHandler(salaryStructuresController.createStructure)
);

router.get(
  '/:id',
  requireAnyPermission(
    SystemPermission.SALARY_READ,
    SystemPermission.SALARY_MANAGE,
    SystemPermission.PAYROLL_READ
  ),
  validateRequest(salaryStructureIdParamSchema),
  asyncHandler(salaryStructuresController.getStructureById)
);

router.patch(
  '/:id',
  requirePermissions(SystemPermission.SALARY_MANAGE),
  validateRequest(updateSalaryStructureSchema),
  asyncHandler(salaryStructuresController.updateStructure)
);

router.delete(
  '/:id',
  requirePermissions(SystemPermission.SALARY_MANAGE),
  validateRequest(salaryStructureIdParamSchema),
  asyncHandler(salaryStructuresController.deleteStructure)
);

export const salaryStructuresRoutes = router;
