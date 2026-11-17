import { Router } from 'express';
import { SystemPermission } from '../../core/rbac/rbac.constants';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { requirePermissions } from '../../middleware/rbac.middleware';
import { enforceTenantIsolation } from '../../middleware/tenant.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { auditController } from './audit.controller';
import { listAuditLogsQuerySchema } from './audit.validation';

const router = Router();

router.use(authenticate, enforceTenantIsolation);

router.get(
  '/',
  requirePermissions(SystemPermission.AUDIT_READ),
  validateRequest(listAuditLogsQuerySchema),
  asyncHandler(auditController.listAuditLogs)
);

export const auditRoutes = router;
