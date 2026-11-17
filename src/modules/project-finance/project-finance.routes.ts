import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requireAnyPermission, requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { projectFinanceController } from './project-finance.controller';
import {
  createExpenseSchema,
  createRevenueSchema,
  projectFinanceQuerySchema,
  updateBudgetSchema,
} from './project-finance.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.WORKFORCE)
);

router.get(
  '/dashboard',
  requireAnyPermission(SystemPermission.PROJECT_FINANCE_READ, SystemPermission.PROJECT_FINANCE_MANAGE),
  asyncHandler(projectFinanceController.getDashboard)
);

router.get(
  '/profitability',
  requireAnyPermission(SystemPermission.PROJECT_FINANCE_READ, SystemPermission.PROJECT_FINANCE_MANAGE),
  validateRequest(projectFinanceQuerySchema),
  asyncHandler(projectFinanceController.getProfitability)
);

router.post(
  '/expenses',
  requirePermissions(SystemPermission.PROJECT_FINANCE_MANAGE),
  validateRequest(createExpenseSchema),
  asyncHandler(projectFinanceController.addExpense)
);

router.post(
  '/revenue',
  requirePermissions(SystemPermission.PROJECT_FINANCE_MANAGE),
  validateRequest(createRevenueSchema),
  asyncHandler(projectFinanceController.recordRevenue)
);

router.patch(
  '/budgets/:projectId',
  requirePermissions(SystemPermission.PROJECT_FINANCE_MANAGE),
  validateRequest(updateBudgetSchema),
  asyncHandler(projectFinanceController.updateBudget)
);

export const projectFinanceRoutes = router;
