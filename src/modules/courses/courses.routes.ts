import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requireAnyPermission, requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { coursesController } from './courses.controller';
import {
  createCourseAssessmentSchema,
  createCourseCategorySchema,
  createCourseContentSchema,
  createCourseModuleSchema,
  createCourseSchema,
  getCourseByIdSchema,
  listCoursesSchema,
  updateCourseSchema,
} from './courses.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.LEARNING)
);

// Course Categories
router.get(
  '/categories',
  requireAnyPermission(SystemPermission.COURSE_READ, SystemPermission.COURSE_MANAGE),
  asyncHandler(coursesController.getCategories)
);

router.post(
  '/categories',
  requirePermissions(SystemPermission.COURSE_MANAGE),
  validateRequest(createCourseCategorySchema),
  asyncHandler(coursesController.createCategory)
);

// Courses
router.get(
  '/',
  requireAnyPermission(SystemPermission.COURSE_READ, SystemPermission.COURSE_MANAGE),
  validateRequest(listCoursesSchema),
  asyncHandler(coursesController.list)
);

router.post(
  '/',
  requirePermissions(SystemPermission.COURSE_MANAGE),
  validateRequest(createCourseSchema),
  asyncHandler(coursesController.create)
);

router.get(
  '/:id',
  requireAnyPermission(SystemPermission.COURSE_READ, SystemPermission.COURSE_MANAGE),
  validateRequest(getCourseByIdSchema),
  asyncHandler(coursesController.getById)
);

router.patch(
  '/:id',
  requirePermissions(SystemPermission.COURSE_MANAGE),
  validateRequest(updateCourseSchema),
  asyncHandler(coursesController.update)
);

router.post(
  '/:id/publish',
  requirePermissions(SystemPermission.COURSE_MANAGE),
  validateRequest(getCourseByIdSchema),
  asyncHandler(coursesController.publish)
);

router.patch(
  '/:id/publish',
  requirePermissions(SystemPermission.COURSE_MANAGE),
  validateRequest(getCourseByIdSchema),
  asyncHandler(coursesController.publish)
);

router.delete(
  '/:id',
  requirePermissions(SystemPermission.COURSE_MANAGE),
  validateRequest(getCourseByIdSchema),
  asyncHandler(coursesController.delete)
);

// Modules & Content
router.post(
  '/:id/modules',
  requirePermissions(SystemPermission.COURSE_MANAGE),
  validateRequest(createCourseModuleSchema),
  asyncHandler(coursesController.addModule)
);

router.post(
  '/modules/:moduleId/contents',
  requirePermissions(SystemPermission.COURSE_MANAGE),
  validateRequest(createCourseContentSchema),
  asyncHandler(coursesController.addContent)
);

router.post(
  '/modules/:moduleId/content',
  requirePermissions(SystemPermission.COURSE_MANAGE),
  validateRequest(createCourseContentSchema),
  asyncHandler(coursesController.addContent)
);

// Assessments
router.post(
  '/:id/assessments',
  requirePermissions(SystemPermission.COURSE_MANAGE),
  validateRequest(createCourseAssessmentSchema),
  asyncHandler(coursesController.addAssessment)
);

export const coursesRoutes = router;
