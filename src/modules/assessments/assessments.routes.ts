import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requireAnyPermission, requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { assessmentsController } from './assessments.controller';
import {
  addAssessmentQuestionSchema,
  createAssessmentTemplateSchema,
  getAssessmentByIdSchema,
  inviteAssessmentSchema,
  listAssessmentsSchema,
  submitAssessmentAttemptSchema,
} from './assessments.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.RECRUITMENT)
);

// Templates
router.get(
  '/templates',
  requireAnyPermission(SystemPermission.ASSESSMENT_READ, SystemPermission.ASSESSMENT_MANAGE),
  asyncHandler(assessmentsController.listTemplates)
);

router.post(
  '/templates',
  requirePermissions(SystemPermission.ASSESSMENT_MANAGE),
  validateRequest(createAssessmentTemplateSchema),
  asyncHandler(assessmentsController.createTemplate)
);

router.get(
  '/templates/:templateId',
  requireAnyPermission(SystemPermission.ASSESSMENT_READ, SystemPermission.ASSESSMENT_MANAGE),
  asyncHandler(assessmentsController.getTemplateById)
);

router.post(
  '/templates/:templateId/questions',
  requirePermissions(SystemPermission.ASSESSMENT_MANAGE),
  validateRequest(addAssessmentQuestionSchema),
  asyncHandler(assessmentsController.addQuestion)
);

// Assessments
router.get(
  '/',
  requireAnyPermission(SystemPermission.ASSESSMENT_READ, SystemPermission.ASSESSMENT_MANAGE),
  validateRequest(listAssessmentsSchema),
  asyncHandler(assessmentsController.list)
);

router.post(
  '/invite',
  requirePermissions(SystemPermission.ASSESSMENT_MANAGE),
  validateRequest(inviteAssessmentSchema),
  asyncHandler(assessmentsController.invite)
);

router.get(
  '/:id',
  requireAnyPermission(SystemPermission.ASSESSMENT_READ, SystemPermission.ASSESSMENT_MANAGE),
  validateRequest(getAssessmentByIdSchema),
  asyncHandler(assessmentsController.getById)
);

router.post(
  '/:id/submit',
  requireAnyPermission(SystemPermission.ASSESSMENT_READ, SystemPermission.ASSESSMENT_MANAGE),
  validateRequest(submitAssessmentAttemptSchema),
  asyncHandler(assessmentsController.submit)
);

export const assessmentsRoutes = router;
