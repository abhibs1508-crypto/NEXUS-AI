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
import { employeesController } from './employees.controller';
import {
  createEmployeeAssetSchema,
  createEmployeeDocumentSchema,
  createEmployeeSchema,
  createEmployeeSkillSchema,
  employeeAssetParamSchema,
  employeeDocumentParamSchema,
  employeeIdParamSchema,
  employeeSkillParamSchema,
  listEmployeesQuerySchema,
  updateEmployeeAssetSchema,
  updateEmployeeSchema,
  updateEmployeeSkillSchema,
} from './employees.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS)
);

// Core Employees CRUD & Reporting Tree
router.get(
  '/',
  requirePermissions(SystemPermission.EMPLOYEE_READ),
  validateRequest(listEmployeesQuerySchema),
  asyncHandler(employeesController.listEmployees)
);

router.post(
  '/',
  requirePermissions(SystemPermission.EMPLOYEE_CREATE),
  validateRequest(createEmployeeSchema),
  asyncHandler(employeesController.createEmployee)
);

router.get(
  '/:id',
  requirePermissions(SystemPermission.EMPLOYEE_READ),
  validateRequest(employeeIdParamSchema),
  asyncHandler(employeesController.getEmployeeById)
);

router.patch(
  '/:id',
  requirePermissions(SystemPermission.EMPLOYEE_UPDATE),
  validateRequest(updateEmployeeSchema),
  asyncHandler(employeesController.updateEmployee)
);

router.delete(
  '/:id',
  requirePermissions(SystemPermission.EMPLOYEE_DELETE),
  validateRequest(employeeIdParamSchema),
  asyncHandler(employeesController.deleteEmployee)
);

router.get(
  '/:id/reporting-tree',
  requirePermissions(SystemPermission.EMPLOYEE_READ),
  validateRequest(employeeIdParamSchema),
  asyncHandler(employeesController.getReportingTree)
);

// Module 5: Employee Skills CRUD
router.get(
  '/:id/skills',
  requirePermissions(SystemPermission.EMPLOYEE_READ),
  validateRequest(employeeIdParamSchema),
  asyncHandler(employeesController.listSkills)
);

router.post(
  '/:id/skills',
  requireAnyPermission(
    SystemPermission.EMPLOYEE_CREATE,
    SystemPermission.EMPLOYEE_UPDATE
  ),
  validateRequest(createEmployeeSkillSchema),
  asyncHandler(employeesController.addSkill)
);

router.patch(
  '/:id/skills/:skillId',
  requirePermissions(SystemPermission.EMPLOYEE_UPDATE),
  validateRequest(updateEmployeeSkillSchema),
  asyncHandler(employeesController.updateSkill)
);

router.delete(
  '/:id/skills/:skillId',
  requireAnyPermission(
    SystemPermission.EMPLOYEE_UPDATE,
    SystemPermission.EMPLOYEE_DELETE
  ),
  validateRequest(employeeSkillParamSchema),
  asyncHandler(employeesController.deleteSkill)
);

// Module 6: Employee Documents CRUD
router.get(
  '/:id/documents',
  requirePermissions(SystemPermission.EMPLOYEE_READ),
  validateRequest(employeeIdParamSchema),
  asyncHandler(employeesController.listDocuments)
);

router.post(
  '/:id/documents',
  requireAnyPermission(
    SystemPermission.EMPLOYEE_CREATE,
    SystemPermission.EMPLOYEE_UPDATE
  ),
  validateRequest(createEmployeeDocumentSchema),
  asyncHandler(employeesController.uploadDocument)
);

router.delete(
  '/:id/documents/:documentId',
  requireAnyPermission(
    SystemPermission.EMPLOYEE_UPDATE,
    SystemPermission.EMPLOYEE_DELETE
  ),
  validateRequest(employeeDocumentParamSchema),
  asyncHandler(employeesController.deleteDocument)
);

// Module 7: Employee Assets CRUD
router.get(
  '/:id/assets',
  requirePermissions(SystemPermission.EMPLOYEE_READ),
  validateRequest(employeeIdParamSchema),
  asyncHandler(employeesController.listAssets)
);

router.post(
  '/:id/assets',
  requireAnyPermission(
    SystemPermission.EMPLOYEE_CREATE,
    SystemPermission.EMPLOYEE_UPDATE
  ),
  validateRequest(createEmployeeAssetSchema),
  asyncHandler(employeesController.assignAsset)
);

router.patch(
  '/:id/assets/:assetId',
  requirePermissions(SystemPermission.EMPLOYEE_UPDATE),
  validateRequest(updateEmployeeAssetSchema),
  asyncHandler(employeesController.updateAsset)
);

router.delete(
  '/:id/assets/:assetId',
  requireAnyPermission(
    SystemPermission.EMPLOYEE_UPDATE,
    SystemPermission.EMPLOYEE_DELETE
  ),
  validateRequest(employeeAssetParamSchema),
  asyncHandler(employeesController.deleteAsset)
);

export const employeesRoutes = router;
