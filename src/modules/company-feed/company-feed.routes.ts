import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { companyFeedController } from './company-feed.controller';

const router = Router();

// Global guards: Auth + Dual Feature Flags
router.use(authenticate);
router.use(requireFeature(FeatureFlagKey.HRMS));
router.use(requireFeature(FeatureFlagKey.EMPLOYEE_EXPERIENCE));

router.get(
  '/',
  requirePermissions(SystemPermission.ENGAGEMENT_READ),
  companyFeedController.listPosts
);

router.get(
  '/:id',
  requirePermissions(SystemPermission.ENGAGEMENT_READ),
  companyFeedController.getPostById
);

router.post(
  '/',
  requirePermissions(SystemPermission.ENGAGEMENT_READ),
  companyFeedController.createPost
);

router.post(
  '/:id/comments',
  requirePermissions(SystemPermission.ENGAGEMENT_READ),
  companyFeedController.addComment
);

router.post(
  '/:id/reactions',
  requirePermissions(SystemPermission.ENGAGEMENT_READ),
  companyFeedController.toggleReaction
);

router.delete(
  '/:id',
  requirePermissions(SystemPermission.ANNOUNCEMENT_MANAGE),
  companyFeedController.deletePost
);

export { router as companyFeedRoutes };
