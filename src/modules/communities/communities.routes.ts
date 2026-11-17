import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { communitiesController } from './communities.controller';

const router = Router();

// Global guards: Auth + Dual Feature Flags
router.use(authenticate);
router.use(requireFeature(FeatureFlagKey.HRMS));
router.use(requireFeature(FeatureFlagKey.EMPLOYEE_EXPERIENCE));

router.get(
  '/',
  requirePermissions(SystemPermission.ENGAGEMENT_READ),
  communitiesController.listCommunities
);

router.get(
  '/:id',
  requirePermissions(SystemPermission.ENGAGEMENT_READ),
  communitiesController.getCommunityById
);

router.post(
  '/',
  requirePermissions(SystemPermission.COMMUNITY_MANAGE),
  communitiesController.createCommunity
);

router.post(
  '/:id/join',
  requirePermissions(SystemPermission.ENGAGEMENT_READ),
  communitiesController.joinCommunity
);

router.post(
  '/:id/leave',
  requirePermissions(SystemPermission.ENGAGEMENT_READ),
  communitiesController.leaveCommunity
);

router.post(
  '/:id/posts',
  requirePermissions(SystemPermission.ENGAGEMENT_READ),
  communitiesController.createPost
);

router.post(
  '/:id/posts/:postId/comments',
  requirePermissions(SystemPermission.ENGAGEMENT_READ),
  communitiesController.addComment
);

router.get(
  '/:id/health',
  requirePermissions(SystemPermission.ENGAGEMENT_READ),
  communitiesController.getHealth
);

export { router as communitiesRoutes };
