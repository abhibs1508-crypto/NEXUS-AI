import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { announcementsController } from './announcements.controller';

const router = Router();

// Global guards: Auth + Dual Feature Flags
router.use(authenticate);
router.use(requireFeature(FeatureFlagKey.HRMS));
router.use(requireFeature(FeatureFlagKey.EMPLOYEE_EXPERIENCE));

router.get(
  '/',
  requirePermissions(SystemPermission.ANNOUNCEMENT_READ),
  announcementsController.list
);

router.get(
  '/:id',
  requirePermissions(SystemPermission.ANNOUNCEMENT_READ),
  announcementsController.getById
);

router.post(
  '/',
  requirePermissions(SystemPermission.ANNOUNCEMENT_MANAGE),
  announcementsController.create
);

router.put(
  '/:id',
  requirePermissions(SystemPermission.ANNOUNCEMENT_MANAGE),
  announcementsController.update
);

router.post(
  '/:id/acknowledge',
  requirePermissions(SystemPermission.ANNOUNCEMENT_READ),
  announcementsController.acknowledge
);

router.post(
  '/:id/read',
  requirePermissions(SystemPermission.ANNOUNCEMENT_READ),
  announcementsController.read
);

router.delete(
  '/:id',
  requirePermissions(SystemPermission.ANNOUNCEMENT_MANAGE),
  announcementsController.delete
);

export { router as announcementsRoutes };
