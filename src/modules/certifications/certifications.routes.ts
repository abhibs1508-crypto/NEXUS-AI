import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requireAnyPermission, requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { certificationsController } from './certifications.controller';
import {
  createCertificationSchema,
  getCertificationByIdSchema,
  issueEmployeeCertificationSchema,
  listCertificationsSchema,
  verifyCertificateSchema,
} from './certifications.validation';

const router = Router();

// Public / Token-based verification endpoint (still gated by feature flags)
router.get(
  '/verify/:certificateNumber',
  validateRequest(verifyCertificateSchema),
  asyncHandler(certificationsController.verify)
);

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.LEARNING)
);

// My certifications
router.get('/me', asyncHandler(certificationsController.getMyCertifications));
router.get('/my', asyncHandler(certificationsController.getMyCertifications));

// Expiring soon
router.get(
  '/expiring-soon',
  requireAnyPermission(SystemPermission.CERTIFICATION_READ, SystemPermission.CERTIFICATION_MANAGE),
  asyncHandler(certificationsController.getExpiringSoon)
);

router.get(
  '/expiring',
  requireAnyPermission(SystemPermission.CERTIFICATION_READ, SystemPermission.CERTIFICATION_MANAGE),
  asyncHandler(certificationsController.getExpiringSoon)
);

// List certifications catalog
router.get(
  '/',
  requireAnyPermission(SystemPermission.CERTIFICATION_READ, SystemPermission.CERTIFICATION_MANAGE),
  validateRequest(listCertificationsSchema),
  asyncHandler(certificationsController.list)
);

// Define new certification in catalog
router.post(
  '/',
  requirePermissions(SystemPermission.CERTIFICATION_MANAGE),
  validateRequest(createCertificationSchema),
  asyncHandler(certificationsController.create)
);

// Get certification by id
router.get(
  '/:id',
  requireAnyPermission(SystemPermission.CERTIFICATION_READ, SystemPermission.CERTIFICATION_MANAGE),
  validateRequest(getCertificationByIdSchema),
  asyncHandler(certificationsController.getById)
);

// Issue certification
router.post(
  '/issue',
  requirePermissions(SystemPermission.CERTIFICATION_MANAGE),
  validateRequest(issueEmployeeCertificationSchema),
  asyncHandler(certificationsController.issue)
);

// Renew certification
router.post(
  '/:id/renew',
  requirePermissions(SystemPermission.CERTIFICATION_MANAGE),
  validateRequest(getCertificationByIdSchema),
  asyncHandler(certificationsController.renew)
);

export const certificationsRoutes = router;
