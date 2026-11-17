import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requireFeature } from '../../middleware/feature-flag.middleware';
import { requireAnyPermission, requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { FeatureFlagKey } from '../features/features.constants';
import { tasksController } from './tasks.controller';
import {
  addTaskAttachmentSchema,
  addTaskCommentSchema,
  createTaskSchema,
  getTaskByIdSchema,
  kanbanBoardSchema,
  listTasksSchema,
  updateTaskSchema,
} from './tasks.validation';

const router = Router();

router.use(
  authenticate,
  enforceTenantIsolation,
  requireFeature(FeatureFlagKey.HRMS),
  requireFeature(FeatureFlagKey.WORKFORCE)
);

router.get(
  '/kanban',
  requireAnyPermission(SystemPermission.TASK_READ, SystemPermission.TASK_MANAGE),
  validateRequest(kanbanBoardSchema),
  asyncHandler(tasksController.getKanban)
);

router.get(
  '/',
  requireAnyPermission(SystemPermission.TASK_READ, SystemPermission.TASK_MANAGE),
  validateRequest(listTasksSchema),
  asyncHandler(tasksController.list)
);

router.post(
  '/',
  requirePermissions(SystemPermission.TASK_MANAGE),
  validateRequest(createTaskSchema),
  asyncHandler(tasksController.create)
);

router.get(
  '/:id',
  requireAnyPermission(SystemPermission.TASK_READ, SystemPermission.TASK_MANAGE),
  validateRequest(getTaskByIdSchema),
  asyncHandler(tasksController.getById)
);

router.patch(
  '/:id',
  requirePermissions(SystemPermission.TASK_MANAGE),
  validateRequest(updateTaskSchema),
  asyncHandler(tasksController.update)
);

router.post(
  '/:id/comments',
  requireAnyPermission(SystemPermission.TASK_READ, SystemPermission.TASK_MANAGE),
  validateRequest(addTaskCommentSchema),
  asyncHandler(tasksController.addComment)
);

router.post(
  '/:id/attachments',
  requirePermissions(SystemPermission.TASK_MANAGE),
  validateRequest(addTaskAttachmentSchema),
  asyncHandler(tasksController.addAttachment)
);

export const tasksRoutes = router;
