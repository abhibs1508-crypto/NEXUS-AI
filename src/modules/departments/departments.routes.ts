import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { departmentsController } from './departments.controller';
import {
  createDepartmentSchema,
  departmentIdParamSchema,
  listDepartmentsQuerySchema,
  updateDepartmentSchema,
} from './departments.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS)
);

router.get(
  '/',
  requirePermissions(SystemPermission.DEPARTMENT_READ),
  validateRequest(listDepartmentsQuerySchema),
  asyncHandler(departmentsController.listDepartments)
);

router.post(
  '/',
  requirePermissions(SystemPermission.DEPARTMENT_CREATE),
  validateRequest(createDepartmentSchema),
  asyncHandler(departmentsController.createDepartment)
);

router.get(
  '/:id',
  requirePermissions(SystemPermission.DEPARTMENT_READ),
  validateRequest(departmentIdParamSchema),
  asyncHandler(departmentsController.getDepartmentById)
);

router.patch(
  '/:id',
  requirePermissions(SystemPermission.DEPARTMENT_UPDATE),
  validateRequest(updateDepartmentSchema),
  asyncHandler(departmentsController.updateDepartment)
);

router.delete(
  '/:id',
  requirePermissions(SystemPermission.DEPARTMENT_DELETE),
  validateRequest(departmentIdParamSchema),
  asyncHandler(departmentsController.deleteDepartment)
);

export const departmentsRoutes = router;
