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
import { loansController } from './loans.controller';
import {
  createLoanSchema,
  listLoansQuerySchema,
  updateLoanSchema,
} from './loans.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.PAYROLL)
);

router.post(
  '/',
  requirePermissions(SystemPermission.LOAN_MANAGE),
  validateRequest(createLoanSchema),
  asyncHandler(loansController.createLoan)
);

router.get(
  '/',
  requireAnyPermission(
    SystemPermission.LOAN_MANAGE,
    SystemPermission.SALARY_READ,
    SystemPermission.PAYROLL_READ
  ),
  validateRequest(listLoansQuerySchema),
  asyncHandler(loansController.listLoans)
);

router.patch(
  '/:id',
  requirePermissions(SystemPermission.LOAN_MANAGE),
  validateRequest(updateLoanSchema),
  asyncHandler(loansController.updateLoan)
);

export const loansRoutes = router;
