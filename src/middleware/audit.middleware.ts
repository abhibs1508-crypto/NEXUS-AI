import { Request, Response, NextFunction, RequestHandler } from 'express';
import { auditService } from '../modules/audit/audit.service';
import { AuditAction, AuditActionType } from '../modules/audit/audit.types';

interface ResolvedAuditMeta {
  action: AuditActionType;
  resource: string;
  resourceId: string | null;
}

const resolveAuditMetadata = (req: Request, responseData: unknown): ResolvedAuditMeta | null => {
  const method = req.method.toUpperCase();
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    return null;
  }

  const path = req.originalUrl.split('?')[0];

  const extractResponseId = (): string | null => {
    if (!responseData || typeof responseData !== 'object') {
      return null;
    }
    const envelope = responseData as Record<string, unknown>;
    const data =
      envelope.data && typeof envelope.data === 'object'
        ? (envelope.data as Record<string, unknown>)
        : null;
    if (!data) {
      return null;
    }
    if (typeof data.id === 'string') {
      return data.id;
    }
    if (data.user && typeof data.user === 'object') {
      const userObj = data.user as Record<string, unknown>;
      if (typeof userObj.id === 'string') {
        return userObj.id;
      }
    }
    return null;
  };

  const paramId =
    req.params.id ??
    req.params.userId ??
    req.params.roleId ??
    req.params.organizationId ??
    req.params.featureKey ??
    req.params.skillId ??
    req.params.documentId ??
    req.params.assetId ??
    extractResponseId();

  // Auth routes
  if (path.endsWith('/auth/register')) {
    return { action: AuditAction.USER_REGISTERED, resource: 'auth', resourceId: paramId };
  }
  if (path.endsWith('/auth/login')) {
    return { action: AuditAction.LOGIN_SUCCESS, resource: 'auth', resourceId: paramId };
  }
  if (path.endsWith('/auth/logout')) {
    return { action: AuditAction.LOGOUT, resource: 'auth', resourceId: req.user?.userId ?? null };
  }
  if (path.endsWith('/auth/refresh-token')) {
    return { action: AuditAction.TOKEN_ROTATED, resource: 'auth', resourceId: paramId };
  }
  if (path.endsWith('/auth/forgot-password')) {
    return { action: AuditAction.PASSWORD_RESET_REQUESTED, resource: 'auth', resourceId: null };
  }
  if (path.endsWith('/auth/reset-password')) {
    return { action: AuditAction.PASSWORD_RESET, resource: 'auth', resourceId: null };
  }
  if (path.endsWith('/auth/accept-invite')) {
    return { action: AuditAction.INVITE_ACCEPTED, resource: 'auth', resourceId: paramId };
  }

  // Users routes
  if (path.includes('/users/invite') && method === 'POST') {
    return { action: AuditAction.USER_INVITED, resource: 'users', resourceId: paramId };
  }
  if (path.includes('/users') && path.endsWith('/roles') && method === 'PUT') {
    return { action: AuditAction.ROLE_ASSIGNED, resource: 'users', resourceId: paramId };
  }
  if (path.includes('/users') && method === 'POST') {
    return { action: AuditAction.USER_CREATED, resource: 'users', resourceId: paramId };
  }
  if (path.includes('/users') && method === 'PATCH') {
    return { action: AuditAction.USER_UPDATED, resource: 'users', resourceId: paramId };
  }
  if (path.includes('/users') && method === 'DELETE') {
    return { action: AuditAction.USER_DELETED, resource: 'users', resourceId: paramId };
  }

  // Roles routes
  if (path.includes('/roles') && path.endsWith('/permissions')) {
    return { action: AuditAction.ROLE_UPDATED, resource: 'roles', resourceId: paramId };
  }
  if (path.includes('/roles') && method === 'POST') {
    return { action: AuditAction.ROLE_CREATED, resource: 'roles', resourceId: paramId };
  }
  if (path.includes('/roles') && method === 'PATCH') {
    return { action: AuditAction.ROLE_UPDATED, resource: 'roles', resourceId: paramId };
  }
  if (path.includes('/roles') && method === 'DELETE') {
    return { action: AuditAction.ROLE_DELETED, resource: 'roles', resourceId: paramId };
  }

  // HRMS Departments routes
  if (path.includes('/departments')) {
    if (method === 'POST') {
      return { action: AuditAction.DEPARTMENT_CREATED, resource: 'departments', resourceId: paramId };
    }
    if (method === 'PATCH') {
      return { action: AuditAction.DEPARTMENT_UPDATED, resource: 'departments', resourceId: paramId };
    }
    if (method === 'DELETE') {
      return { action: AuditAction.DEPARTMENT_DELETED, resource: 'departments', resourceId: paramId };
    }
  }

  // HRMS Teams routes
  if (path.includes('/teams')) {
    if (method === 'POST') {
      return { action: AuditAction.TEAM_CREATED, resource: 'teams', resourceId: paramId };
    }
    if (method === 'PATCH') {
      return { action: AuditAction.TEAM_UPDATED, resource: 'teams', resourceId: paramId };
    }
    if (method === 'DELETE') {
      return { action: AuditAction.TEAM_DELETED, resource: 'teams', resourceId: paramId };
    }
  }

  // HRMS Designations routes
  if (path.includes('/designations')) {
    if (method === 'POST') {
      return { action: AuditAction.DESIGNATION_CREATED, resource: 'designations', resourceId: paramId };
    }
    if (method === 'PATCH') {
      return { action: AuditAction.DESIGNATION_UPDATED, resource: 'designations', resourceId: paramId };
    }
    if (method === 'DELETE') {
      return { action: AuditAction.DESIGNATION_DELETED, resource: 'designations', resourceId: paramId };
    }
  }

  // HRMS Employee sub-resources (skills, documents, assets) & Employees routes
  if (path.includes('/skills')) {
    if (method === 'POST') {
      return {
        action: AuditAction.EMPLOYEE_SKILL_CREATED,
        resource: 'employee_skills',
        resourceId: paramId,
      };
    }
    if (method === 'PATCH') {
      return {
        action: AuditAction.EMPLOYEE_SKILL_UPDATED,
        resource: 'employee_skills',
        resourceId: paramId,
      };
    }
    if (method === 'DELETE') {
      return {
        action: AuditAction.EMPLOYEE_SKILL_DELETED,
        resource: 'employee_skills',
        resourceId: paramId,
      };
    }
  }

  if (path.includes('/documents')) {
    if (method === 'POST') {
      return {
        action: AuditAction.DOCUMENT_UPLOADED,
        resource: 'employee_documents',
        resourceId: paramId,
      };
    }
    if (method === 'DELETE') {
      return {
        action: AuditAction.DOCUMENT_DELETED,
        resource: 'employee_documents',
        resourceId: paramId,
      };
    }
  }

  if (path.includes('/assets')) {
    if (method === 'POST') {
      return {
        action: AuditAction.ASSET_ASSIGNED,
        resource: 'employee_assets',
        resourceId: paramId,
      };
    }
    if (method === 'PATCH') {
      return {
        action: AuditAction.ASSET_UPDATED,
        resource: 'employee_assets',
        resourceId: paramId,
      };
    }
    if (method === 'DELETE') {
      return {
        action: AuditAction.ASSET_UNASSIGNED,
        resource: 'employee_assets',
        resourceId: paramId,
      };
    }
  }

  if (path.includes('/employees')) {
    if (method === 'POST') {
      return { action: AuditAction.EMPLOYEE_CREATED, resource: 'employees', resourceId: paramId };
    }
    if (method === 'PATCH') {
      return { action: AuditAction.EMPLOYEE_UPDATED, resource: 'employees', resourceId: paramId };
    }
    if (method === 'DELETE') {
      return { action: AuditAction.EMPLOYEE_DELETED, resource: 'employees', resourceId: paramId };
    }
  }

  // Sprint 3: Shifts routes
  if (path.includes('/shifts')) {
    if (method === 'POST') {
      return { action: AuditAction.SHIFT_CREATED, resource: 'shifts', resourceId: paramId };
    }
    if (method === 'PATCH') {
      return { action: AuditAction.SHIFT_UPDATED, resource: 'shifts', resourceId: paramId };
    }
    if (method === 'DELETE') {
      return { action: AuditAction.SHIFT_DELETED, resource: 'shifts', resourceId: paramId };
    }
  }

  // Sprint 3: Holidays routes
  if (path.includes('/holidays')) {
    if (method === 'POST') {
      return { action: AuditAction.HOLIDAY_CREATED, resource: 'holidays', resourceId: paramId };
    }
    if (method === 'PATCH') {
      return { action: AuditAction.HOLIDAY_UPDATED, resource: 'holidays', resourceId: paramId };
    }
    if (method === 'DELETE') {
      return { action: AuditAction.HOLIDAY_DELETED, resource: 'holidays', resourceId: paramId };
    }
  }

  // Sprint 3: Attendance routes
  if (path.includes('/attendance')) {
    if (path.endsWith('/check-in') && method === 'POST') {
      return { action: AuditAction.ATTENDANCE_CHECKIN, resource: 'attendance_logs', resourceId: paramId };
    }
    if (path.endsWith('/check-out') && method === 'POST') {
      return { action: AuditAction.ATTENDANCE_CHECKOUT, resource: 'attendance_logs', resourceId: paramId };
    }
    if (path.endsWith('/regularize') && method === 'PATCH') {
      return { action: AuditAction.ATTENDANCE_REGULARIZED, resource: 'attendance_logs', resourceId: paramId };
    }
  }

  // Sprint 3: Leaves routes
  if (path.includes('/leaves')) {
    if (path.endsWith('/approve') && method === 'PATCH') {
      return { action: AuditAction.LEAVE_APPROVED, resource: 'leave_requests', resourceId: paramId };
    }
    if (path.endsWith('/reject') && method === 'PATCH') {
      return { action: AuditAction.LEAVE_REJECTED, resource: 'leave_requests', resourceId: paramId };
    }
    if (path.endsWith('/cancel') && method === 'PATCH') {
      return { action: AuditAction.LEAVE_CANCELLED, resource: 'leave_requests', resourceId: paramId };
    }
    if (path.includes('/types') && method === 'POST') {
      return { action: AuditAction.LEAVE_TYPE_CREATED, resource: 'leave_types', resourceId: paramId };
    }
    if (path.includes('/balances') && method === 'POST') {
      return { action: AuditAction.LEAVE_BALANCE_ALLOCATED, resource: 'leave_balances', resourceId: paramId };
    }
    if (method === 'POST') {
      return { action: AuditAction.LEAVE_REQUESTED, resource: 'leave_requests', resourceId: paramId };
    }
  }

  // Sprint 4: Salary Components routes
  if (path.includes('/salary-components')) {
    if (method === 'POST') {
      return { action: AuditAction.SALARY_COMPONENT_CREATED, resource: 'salary_components', resourceId: paramId };
    }
    if (method === 'PATCH') {
      return { action: AuditAction.SALARY_COMPONENT_UPDATED, resource: 'salary_components', resourceId: paramId };
    }
    if (method === 'DELETE') {
      return { action: AuditAction.SALARY_COMPONENT_DELETED, resource: 'salary_components', resourceId: paramId };
    }
  }

  // Sprint 4: Salary Structures routes
  if (path.includes('/salary-structures')) {
    if (method === 'POST') {
      return { action: AuditAction.SALARY_STRUCTURE_CREATED, resource: 'salary_structures', resourceId: paramId };
    }
    if (method === 'PATCH') {
      return { action: AuditAction.SALARY_STRUCTURE_UPDATED, resource: 'salary_structures', resourceId: paramId };
    }
    if (method === 'DELETE') {
      return { action: AuditAction.SALARY_STRUCTURE_DELETED, resource: 'salary_structures', resourceId: paramId };
    }
  }

  // Sprint 4: Employee Salary routes
  if (path.includes('/employee-salary')) {
    if (method === 'POST') {
      return { action: AuditAction.SALARY_ASSIGNED, resource: 'employee_salary', resourceId: paramId };
    }
    if (method === 'PATCH') {
      return { action: AuditAction.SALARY_REVISED, resource: 'employee_salary', resourceId: paramId };
    }
  }

  // Sprint 4: Payroll Cycles routes
  if (path.includes('/payroll-cycles')) {
    if (method === 'POST') {
      return { action: AuditAction.PAYROLL_CYCLE_CREATED, resource: 'payroll_cycles', resourceId: paramId };
    }
    if (method === 'PATCH') {
      return { action: AuditAction.PAYROLL_CYCLE_UPDATED, resource: 'payroll_cycles', resourceId: paramId };
    }
  }

  // Sprint 4: Payroll Engine routes
  if (path.includes('/payroll')) {
    if (path.endsWith('/preview') && method === 'POST') {
      return { action: AuditAction.PAYROLL_PREVIEWED, resource: 'payroll_runs', resourceId: paramId };
    }
    if (path.endsWith('/process') && method === 'POST') {
      return { action: AuditAction.PAYROLL_PROCESSED, resource: 'payroll_runs', resourceId: paramId };
    }
    if (path.endsWith('/lock') && method === 'POST') {
      return { action: AuditAction.PAYROLL_LOCKED, resource: 'payroll_cycles', resourceId: paramId };
    }
  }

  // Sprint 4: Reimbursements routes
  if (path.includes('/reimbursements')) {
    if (path.endsWith('/approve') && method === 'PATCH') {
      return { action: AuditAction.REIMBURSEMENT_APPROVED, resource: 'reimbursements', resourceId: paramId };
    }
    if (path.endsWith('/reject') && method === 'PATCH') {
      return { action: AuditAction.REIMBURSEMENT_REJECTED, resource: 'reimbursements', resourceId: paramId };
    }
    if (method === 'POST') {
      return { action: AuditAction.REIMBURSEMENT_REQUESTED, resource: 'reimbursements', resourceId: paramId };
    }
  }

  // Sprint 4: Loans routes
  if (path.includes('/loans')) {
    if (method === 'POST') {
      return { action: AuditAction.LOAN_CREATED, resource: 'employee_loans', resourceId: paramId };
    }
    if (method === 'PATCH') {
      return { action: AuditAction.LOAN_UPDATED, resource: 'employee_loans', resourceId: paramId };
    }
  }

  // Sprint 5: Goals routes
  if (path.includes('/goals')) {
    if (path.endsWith('/progress') && method === 'POST') {
      return { action: AuditAction.GOAL_PROGRESS_UPDATED, resource: 'goals', resourceId: paramId };
    }
    if (method === 'POST') {
      return { action: AuditAction.GOAL_CREATED, resource: 'goals', resourceId: paramId };
    }
    if (method === 'PATCH') {
      return { action: AuditAction.GOAL_UPDATED, resource: 'goals', resourceId: paramId };
    }
  }

  // Sprint 5: OKRs routes
  if (path.includes('/okrs')) {
    if (path.includes('/key-results') && (method === 'POST' || method === 'PATCH')) {
      return { action: AuditAction.KEY_RESULT_UPDATED, resource: 'key_results', resourceId: paramId };
    }
    if (method === 'POST') {
      return { action: AuditAction.OKR_CREATED, resource: 'objectives', resourceId: paramId };
    }
    if (method === 'PATCH') {
      return { action: AuditAction.OKR_UPDATED, resource: 'objectives', resourceId: paramId };
    }
  }

  // Sprint 5: KPIs routes
  if (path.includes('/kpis')) {
    if (path.includes('/templates') && method === 'POST') {
      return { action: AuditAction.KPI_TEMPLATE_CREATED, resource: 'kpi_templates', resourceId: paramId };
    }
    if (path.includes('/assign') && method === 'POST') {
      return { action: AuditAction.EMPLOYEE_KPI_ASSIGNED, resource: 'employee_kpis', resourceId: paramId };
    }
    if (path.includes('/employee') && method === 'PATCH') {
      return { action: AuditAction.EMPLOYEE_KPI_UPDATED, resource: 'employee_kpis', resourceId: paramId };
    }
  }

  // Sprint 5: Performance Reviews routes
  if (path.includes('/reviews')) {
    if (path.includes('/cycles') && path.endsWith('/start') && method === 'POST') {
      return { action: AuditAction.REVIEW_CYCLE_STARTED, resource: 'review_cycles', resourceId: paramId };
    }
    if (path.includes('/cycles') && method === 'POST') {
      return { action: AuditAction.REVIEW_CYCLE_CREATED, resource: 'review_cycles', resourceId: paramId };
    }
    if (path.endsWith('/self') && method === 'POST') {
      return { action: AuditAction.SELF_ASSESSMENT_SUBMITTED, resource: 'self_assessments', resourceId: paramId };
    }
    if (path.endsWith('/manager') && method === 'POST') {
      return { action: AuditAction.MANAGER_REVIEW_SUBMITTED, resource: 'manager_reviews', resourceId: paramId };
    }
  }

  // Sprint 5: 360 Feedback routes
  if (path.includes('/feedback')) {
    if (path.includes('/request') && method === 'POST') {
      return { action: AuditAction.FEEDBACK_REQUESTED, resource: 'feedback_requests', resourceId: paramId };
    }
    if (path.includes('/submit') && method === 'POST') {
      return { action: AuditAction.FEEDBACK_SUBMITTED, resource: 'feedback_responses', resourceId: paramId };
    }
  }

  // Sprint 5: Performance Analytics & Promotions routes
  if (path.includes('/performance')) {
    if (path.includes('/promotions') && (method === 'POST' || method === 'PATCH')) {
      return { action: AuditAction.PROMOTION_RECOMMENDED, resource: 'promotion_recommendations', resourceId: paramId };
    }
  }

  if (path.includes('/features')) {
    return {
      action: AuditAction.FEATURE_FLAG_UPDATED,
      resource: 'organization_features',
      resourceId: paramId,
    };
  }

  if (path.includes('/settings')) {
    return {
      action: AuditAction.ORGANIZATION_SETTINGS_UPDATED,
      resource: 'organization_settings',
      resourceId: paramId ?? req.user?.organizationId ?? null,
    };
  }

  if (path.includes('/organizations') && method === 'POST') {
    return {
      action: AuditAction.ORGANIZATION_CREATED,
      resource: 'organizations',
      resourceId: paramId,
    };
  }
  if (path.includes('/organizations') && method === 'PATCH') {
    return {
      action: AuditAction.ORGANIZATION_UPDATED,
      resource: 'organizations',
      resourceId: paramId ?? req.user?.organizationId ?? null,
    };
  }

  return null;
};

const extractActorFromResponse = (
  responseBody: unknown
): { userId?: string; organizationId?: string } => {
  if (!responseBody || typeof responseBody !== 'object') {
    return {};
  }
  const envelope = responseBody as Record<string, unknown>;
  if (!envelope.data || typeof envelope.data !== 'object') {
    return {};
  }
  const data = envelope.data as Record<string, unknown>;
  if (data.user && typeof data.user === 'object') {
    const userObj = data.user as Record<string, unknown>;
    const userId = typeof userObj.id === 'string' ? userObj.id : undefined;
    const orgObj =
      userObj.organization && typeof userObj.organization === 'object'
        ? (userObj.organization as Record<string, unknown>)
        : undefined;
    const organizationId =
      orgObj && typeof orgObj.id === 'string'
        ? orgObj.id
        : typeof userObj.organizationId === 'string'
          ? userObj.organizationId
          : undefined;
    return { userId, organizationId };
  }
  return {};
};

export const auditMiddleware: RequestHandler = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const originalJson = res.json.bind(res);

  res.json = ((body: unknown): Response => {
    if (res.statusCode >= 200 && res.statusCode < 300) {
      const meta = resolveAuditMetadata(req, body);
      if (meta) {
        const extracted = extractActorFromResponse(body);
        const envelopeData =
          body && typeof body === 'object' && 'data' in (body as Record<string, unknown>)
            ? (body as Record<string, unknown>).data
            : undefined;

        void auditService.record({
          organizationId: req.user?.organizationId ?? extracted.organizationId ?? null,
          userId: req.user?.userId ?? extracted.userId ?? null,
          requestId: req.requestId ?? null,
          action: meta.action,
          resource: meta.resource,
          resourceId: meta.resourceId,
          oldValue: req.params && Object.keys(req.params).length > 0 ? req.params : null,
          newValue: {
            requestBody: req.body as unknown,
            result: envelopeData,
          },
          ipAddress: req.ip ?? null,
        });
      }
    }

    return originalJson(body);
  }) as Response['json'];

  next();
};
