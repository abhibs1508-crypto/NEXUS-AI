import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requireAnyPermission, requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { candidatesController } from './candidates.controller';
import {
  createCandidateSchema,
  createCommunicationTemplateSchema,
  getCandidateByIdSchema,
  listCandidatesSchema,
  sendCandidateMessageSchema,
  updateCandidateSchema,
} from './candidates.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.RECRUITMENT)
);

// Communication Templates
router.get(
  '/templates',
  requireAnyPermission(SystemPermission.CANDIDATE_READ, SystemPermission.CANDIDATE_MANAGE),
  asyncHandler(candidatesController.listTemplates)
);

router.post(
  '/templates',
  requirePermissions(SystemPermission.CANDIDATE_MANAGE),
  validateRequest(createCommunicationTemplateSchema),
  asyncHandler(candidatesController.createTemplate)
);

// Candidate CRUD
router.get(
  '/',
  requireAnyPermission(SystemPermission.CANDIDATE_READ, SystemPermission.CANDIDATE_MANAGE),
  validateRequest(listCandidatesSchema),
  asyncHandler(candidatesController.list)
);

router.post(
  '/',
  requirePermissions(SystemPermission.CANDIDATE_MANAGE),
  validateRequest(createCandidateSchema),
  asyncHandler(candidatesController.create)
);

router.get(
  '/:id',
  requireAnyPermission(SystemPermission.CANDIDATE_READ, SystemPermission.CANDIDATE_MANAGE),
  validateRequest(getCandidateByIdSchema),
  asyncHandler(candidatesController.getById)
);

router.patch(
  '/:id',
  requirePermissions(SystemPermission.CANDIDATE_MANAGE),
  validateRequest(updateCandidateSchema),
  asyncHandler(candidatesController.update)
);

// Mandatory Enhancement 2: Candidate Activity Timeline
router.get(
  '/:id/timeline',
  requireAnyPermission(SystemPermission.CANDIDATE_READ, SystemPermission.CANDIDATE_MANAGE),
  validateRequest(getCandidateByIdSchema),
  asyncHandler(candidatesController.getTimeline)
);

// Communication Center messages
router.post(
  '/:id/messages',
  requirePermissions(SystemPermission.CANDIDATE_MANAGE),
  validateRequest(sendCandidateMessageSchema),
  asyncHandler(candidatesController.sendMessage)
);

router.get(
  '/:id/messages',
  requireAnyPermission(SystemPermission.CANDIDATE_READ, SystemPermission.CANDIDATE_MANAGE),
  validateRequest(getCandidateByIdSchema),
  asyncHandler(candidatesController.getMessages)
);

export const candidatesRoutes = router;
