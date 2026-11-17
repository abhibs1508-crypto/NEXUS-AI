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
import { reimbursementsController } from './reimbursements.controller';
import {
  createReimbursementSchema,
  listReimbursementsQuerySchema,
  reviewReimbursementSchema,
} from './reimbursements.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.PAYROLL)
);

router.post(
  '/',
  requireAnyPermission(
    SystemPermission.REIMBURSEMENT_REQUEST,
    SystemPermission.REIMBURSEMENT_APPROVE
  ),
  validateRequest(createReimbursementSchema),
  asyncHandler(reimbursementsController.requestReimbursement)
);

router.get(
  '/',
  requireAnyPermission(
    SystemPermission.REIMBURSEMENT_REQUEST,
    SystemPermission.REIMBURSEMENT_APPROVE,
    SystemPermission.PAYROLL_READ
  ),
  validateRequest(listReimbursementsQuerySchema),
  asyncHandler(reimbursementsController.listReimbursements)
);

router.patch(
  '/:id/approve',
  requirePermissions(SystemPermission.REIMBURSEMENT_APPROVE),
  validateRequest(reviewReimbursementSchema),
  asyncHandler(reimbursementsController.approveReimbursement)
);

router.patch(
  '/:id/reject',
  requirePermissions(SystemPermission.REIMBURSEMENT_APPROVE),
  validateRequest(reviewReimbursementSchema),
  asyncHandler(reimbursementsController.rejectReimbursement)
);

export const reimbursementsRoutes = router;
