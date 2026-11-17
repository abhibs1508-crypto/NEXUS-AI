import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requireAnyPermission, requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { kpisController } from './kpis.controller';
import {
  assignEmployeeKpiSchema,
  createKpiTemplateSchema,
  getEmployeeKpisSchema,
  updateEmployeeKpiSchema,
} from './kpis.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.PERFORMANCE)
);

router.post(
  '/templates',
  requirePermissions(SystemPermission.KPI_MANAGE),
  validateRequest(createKpiTemplateSchema),
  asyncHandler(kpisController.createTemplate)
);

router.get(
  '/templates',
  requireAnyPermission(SystemPermission.KPI_READ, SystemPermission.KPI_MANAGE),
  asyncHandler(kpisController.listTemplates)
);

router.post(
  '/assign',
  requirePermissions(SystemPermission.KPI_MANAGE),
  validateRequest(assignEmployeeKpiSchema),
  asyncHandler(kpisController.assignEmployeeKpi)
);

router.get(
  '/employee/:employeeId',
  requireAnyPermission(SystemPermission.KPI_READ, SystemPermission.KPI_MANAGE),
  validateRequest(getEmployeeKpisSchema),
  asyncHandler(kpisController.getEmployeeKpis)
);

router.patch(
  '/employee/:id',
  requirePermissions(SystemPermission.KPI_MANAGE),
  validateRequest(updateEmployeeKpiSchema),
  asyncHandler(kpisController.updateEmployeeKpi)
);

export const kpisRoutes = router;
