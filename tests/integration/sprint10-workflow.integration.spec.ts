import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/config/database';
import { jwtService } from '../../src/core/auth/jwt.service';
import { ALL_PERMISSIONS, SystemRole } from '../../src/core/rbac/rbac.constants';
import { featuresService } from '../../src/modules/features/features.service';
import { auditService } from '../../src/modules/audit/audit.service';
import { workflowTemplatesService } from '../../src/modules/workflow-templates/workflow-templates.service';
import { workflowStepsService } from '../../src/modules/workflow-steps/workflow-steps.service';
import { workflowInstancesService } from '../../src/modules/workflow-instances/workflow-instances.service';
import { workflowApprovalsService } from '../../src/modules/workflow-approvals/workflow-approvals.service';
import { workflowDelegationsService } from '../../src/modules/workflow-delegations/workflow-delegations.service';
import { workflowEscalationsService } from '../../src/modules/workflow-escalations/workflow-escalations.service';
import { workflowSlaService } from '../../src/modules/workflow-sla/workflow-sla.service';
import { workflowRulesService } from '../../src/modules/workflow-rules/workflow-rules.service';
import { workflowAnalyticsService } from '../../src/modules/workflow-analytics/workflow-analytics.service';
import { workflowAuditService } from '../../src/modules/workflow-audit/workflow-audit.service';
import {
  WorkflowApprovalDecision,
  WorkflowApprovalMode,
  WorkflowAuditEventType,
  WorkflowDelegationStatus,
  WorkflowEscalationStatus,
  WorkflowEscalationType,
  WorkflowStatus,
  WorkflowStepStatus,
  WorkflowStepType,
  WorkflowType,
} from '@prisma/client';

describe('Sprint 10: Enterprise Workflow Engine Integration Tests', () => {
  const orgId = '11111111-2222-4333-8444-555555555555';
  const userId = 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee';
  const sessionId = 'bbbbbbbb-cccc-4ddd-8eee-ffffffffffff';
  const restrictedSessionId = 'cccccccc-dddd-4eee-8fff-000000000000';

  let ownerToken: string;
  let restrictedToken: string;

  const templateId = '22222222-3333-4444-8555-666666666666';
  const instanceId = '33333333-4444-5555-8666-777777777777';
  const stepId = '44444444-5555-6666-8777-888888888888';
  const approvalId = '55555555-6666-7777-8888-999999999999';

  beforeEach(() => {
    ownerToken = jwtService.generateAccessToken({
      sub: userId,
      orgId,
      email: 'chief-workflow-officer@nexus-ai.io',
      sessionId,
      roles: [SystemRole.ORGANIZATION_OWNER],
      permissions: ALL_PERMISSIONS.map((p) => p.name),
    });

    restrictedToken = jwtService.generateAccessToken({
      sub: userId,
      orgId,
      email: 'restricted-employee@nexus-ai.io',
      sessionId: restrictedSessionId,
      roles: [SystemRole.EMPLOYEE],
      permissions: ['employee.read'],
    });

    (jest.spyOn(prisma.userSession, 'findUnique') as any).mockImplementation((args: any) => {
      const isRestricted = args.where.id === restrictedSessionId;
      const rolePerms = isRestricted
        ? [{ permission: { name: 'employee.read' } }]
        : ALL_PERMISSIONS.map((p) => ({ permission: { name: p.name } }));

      return Promise.resolve({
        id: args.where.id,
        userId,
        organizationId: orgId,
        isRevoked: false,
        expiresAt: new Date(Date.now() + 86400000),
        user: {
          id: userId,
          organizationId: orgId,
          email: isRestricted ? 'restricted-employee@nexus-ai.io' : 'chief-workflow-officer@nexus-ai.io',
          status: 'ACTIVE',
          organization: {
            id: orgId,
            name: 'Nexus Enterprise',
            slug: 'nexus-enterprise',
            isActive: true,
          },
          userRoles: [
            {
              role: {
                id: 'role-1',
                name: isRestricted ? SystemRole.EMPLOYEE : SystemRole.ORGANIZATION_OWNER,
                rolePermissions: rolePerms,
              },
            },
          ],
        },
      });
    });

    jest.spyOn(auditService, 'record').mockResolvedValue(null as any);
    jest.spyOn(featuresService, 'isFeatureEnabled').mockResolvedValue(true);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  // 1. Security & RBAC Guards
  describe('Security & RBAC Enforcement', () => {
    it('should return 401 Unauthorized when request lacks authorization header', async () => {
      const res = await request(app).get('/api/v1/workflow-templates');
      expect(res.status).toBe(401);
    });

    it('should return 403 Forbidden when user lacks required permission', async () => {
      const res = await request(app)
        .post('/api/v1/workflow-templates')
        .set('Authorization', `Bearer ${restrictedToken}`)
        .send({
          code: 'UNAUTHORIZED_FLOW',
          name: 'Unauthorized',
          workflowType: WorkflowType.CUSTOM,
        });
      expect(res.status).toBe(403);
    });

    it('should return 403 Forbidden when feature flag WORKFLOW_ENGINE is disabled', async () => {
      jest.spyOn(featuresService, 'isFeatureEnabled').mockImplementation(async (_, flag) => {
        return flag !== 'WORKFLOW_ENGINE';
      });

      const res = await request(app)
        .get('/api/v1/workflow-templates')
        .set('Authorization', `Bearer ${ownerToken}`);
      expect(res.status).toBe(403);
    });
  });

  // 2. Workflow Templates API
  describe('Workflow Templates API', () => {
    it('POST /api/v1/workflow-templates - should create workflow template', async () => {
      jest.spyOn(workflowTemplatesService, 'createTemplate').mockResolvedValue({
        id: templateId,
        organizationId: orgId,
        code: 'INT_OFFER_V1',
        name: 'Offer Approval Process',
        workflowType: WorkflowType.JOB_OFFER,
      } as any);

      const res = await request(app)
        .post('/api/v1/workflow-templates')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          code: 'INT_OFFER_V1',
          name: 'Offer Approval Process',
          workflowType: WorkflowType.JOB_OFFER,
          description: 'Standard recruitment offer approval pipeline',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBe(templateId);
    });

    it('GET /api/v1/workflow-templates - should list workflow templates', async () => {
      jest.spyOn(workflowTemplatesService, 'getTemplates').mockResolvedValue({
        data: [{ id: templateId, name: 'Offer' } as any],
        total: 1,
      });

      const res = await request(app)
        .get('/api/v1/workflow-templates')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(1);
    });

    it('GET /api/v1/workflow-templates/:id - should get template by id', async () => {
      jest.spyOn(workflowTemplatesService, 'getTemplateById').mockResolvedValue({
        id: templateId,
        code: 'INT_OFFER_V1',
      } as any);

      const res = await request(app)
        .get(`/api/v1/workflow-templates/${templateId}`)
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.id).toBe(templateId);
    });
  });

  // 3. Workflow Steps API
  describe('Workflow Steps API', () => {
    it('POST /api/v1/workflow-steps - should create step', async () => {
      const versionUuid = '77777777-7777-4777-8777-777777777777';
      jest.spyOn(workflowStepsService, 'createStep').mockResolvedValue({
        id: stepId,
        versionId: versionUuid,
        stepOrder: 1,
        name: 'Initial HR Review',
        stepType: WorkflowStepType.APPROVAL,
        approvalMode: WorkflowApprovalMode.SINGLE,
      } as any);

      const res = await request(app)
        .post('/api/v1/workflow-steps')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          versionId: versionUuid,
          stepOrder: 1,
          name: 'Initial HR Review',
          stepType: WorkflowStepType.APPROVAL,
          approvalMode: WorkflowApprovalMode.SINGLE,
        });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe(stepId);
    });

    it('GET /api/v1/workflow-steps/version/:versionId - should list steps for version', async () => {
      jest.spyOn(workflowStepsService, 'getStepsByVersionId').mockResolvedValue([
        { id: stepId, name: 'Initial HR Review' } as any,
      ]);

      const res = await request(app)
        .get(`/api/v1/workflow-steps/version/ver-1`)
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
    });
  });

  // 4. Workflow Instances API
  describe('Workflow Instances API', () => {
    it('POST /api/v1/workflow-instances - should initiate workflow instance with dynamic routing', async () => {
      jest.spyOn(workflowInstancesService, 'createInstance').mockResolvedValue({
        id: instanceId,
        workflowNumber: 'WF-INT-001',
        title: 'VP Engineering Offer',
        workflowType: WorkflowType.JOB_OFFER,
        status: WorkflowStatus.SUBMITTED,
        currentStepOrder: 1,
      } as any);

      const res = await request(app)
        .post('/api/v1/workflow-instances')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          workflowType: WorkflowType.JOB_OFFER,
          title: 'VP Engineering Offer',
          priority: 'HIGH',
          targetEntity: 'JOB_OFFER',
          targetEntityId: 'offer-123',
          contextData: { salary: 3000000 },
        });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe(instanceId);
      expect(res.body.data.workflowNumber).toBe('WF-INT-001');
    });

    it('POST /api/v1/workflow-instances/:id/comments - should add comment', async () => {
      jest.spyOn(workflowInstancesService, 'addComment').mockResolvedValue({
        id: 'comm-1',
        commentText: 'Candidate requested +5% bonus adjustment',
      } as any);

      const res = await request(app)
        .post(`/api/v1/workflow-instances/${instanceId}/comments`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          commentText: 'Candidate requested +5% bonus adjustment',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.commentText).toContain('Candidate requested');
    });

    it('POST /api/v1/workflow-instances/:id/cancel - should cancel instance', async () => {
      jest.spyOn(workflowInstancesService, 'cancelInstance').mockResolvedValue({
        id: instanceId,
        status: WorkflowStatus.CANCELLED,
      } as any);

      const res = await request(app)
        .post(`/api/v1/workflow-instances/${instanceId}/cancel`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          reason: 'Position put on hold',
        });

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe(WorkflowStatus.CANCELLED);
    });
  });

  // 5. Workflow Approvals API
  describe('Workflow Approvals API', () => {
    it('GET /api/v1/workflow-approvals/pending - should return pending approvals for approver', async () => {
      jest.spyOn(workflowApprovalsService, 'getPendingApprovals').mockResolvedValue({
        data: [{ id: approvalId, decision: WorkflowApprovalDecision.PENDING } as any],
        total: 1,
      });

      const res = await request(app)
        .get('/api/v1/workflow-approvals/pending')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
    });

    it('POST /api/v1/workflow-approvals/:id/decision - should record decision and advance step', async () => {
      jest.spyOn(workflowApprovalsService, 'submitDecision').mockResolvedValue({
        approval: { id: approvalId, decision: WorkflowApprovalDecision.APPROVED } as any,
        isStepCompleted: true,
        stepStatus: WorkflowStepStatus.APPROVED,
        isInstanceCompleted: true,
        isRejected: false,
        instanceStatus: WorkflowStatus.APPROVED,
      });

      const res = await request(app)
        .post(`/api/v1/workflow-approvals/${approvalId}/decision`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          decision: WorkflowApprovalDecision.APPROVED,
          comments: 'Approved unconditionally',
        });

      expect(res.status).toBe(200);
      expect(res.body.data.approval.decision).toBe(WorkflowApprovalDecision.APPROVED);
      expect(res.body.data.isStepCompleted).toBe(true);
    });
  });

  // 6. Workflow Delegations API
  describe('Workflow Delegations API', () => {
    it('POST /api/v1/workflow-delegations - should create delegation', async () => {
      const delegateUuid = '88888888-8888-4888-8888-888888888888';
      jest.spyOn(workflowDelegationsService, 'createDelegation').mockResolvedValue({
        id: 'del-1',
        delegatorId: userId,
        delegateId: delegateUuid,
        status: WorkflowDelegationStatus.ACTIVE,
      } as any);

      const res = await request(app)
        .post('/api/v1/workflow-delegations')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          delegateId: delegateUuid,
          startDate: '2026-11-01T00:00:00.000Z',
          endDate: '2026-11-15T00:00:00.000Z',
          reason: 'Medical Leave',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe('del-1');
    });

    it('POST /api/v1/workflow-delegations/:id/revoke - should revoke delegation', async () => {
      jest.spyOn(workflowDelegationsService, 'revokeDelegation').mockResolvedValue({
        id: 'del-1',
        status: WorkflowDelegationStatus.REVOKED,
      } as any);

      const res = await request(app)
        .post('/api/v1/workflow-delegations/del-1/revoke')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          reason: 'Returned early from leave',
        });

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe(WorkflowDelegationStatus.REVOKED);
    });
  });

  // 7. Workflow Escalations API
  describe('Workflow Escalations API', () => {
    it('POST /api/v1/workflow-escalations - should trigger escalation', async () => {
      jest.spyOn(workflowEscalationsService, 'triggerEscalation').mockResolvedValue({
        id: 'esc-1',
        instanceId,
        escalateToRole: 'VP',
        status: WorkflowEscalationStatus.TRIGGERED,
      } as any);

      const res = await request(app)
        .post('/api/v1/workflow-escalations')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          instanceId,
          escalateToRole: 'VP',
          reason: 'Exceeded 96 hour threshold',
          escalationType: WorkflowEscalationType.TIME_BASED,
        });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe('esc-1');
    });

    it('POST /api/v1/workflow-escalations/:id/resolve - should resolve escalation', async () => {
      jest.spyOn(workflowEscalationsService, 'resolveEscalation').mockResolvedValue({
        id: 'esc-1',
        status: WorkflowEscalationStatus.RESOLVED,
      } as any);

      const res = await request(app)
        .post('/api/v1/workflow-escalations/esc-1/resolve')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          notes: 'Approved directly by VP',
        });

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe(WorkflowEscalationStatus.RESOLVED);
    });
  });

  // 8. Workflow SLA & Rules API
  describe('Workflow SLA & Rules API', () => {
    it('POST /api/v1/workflow-sla - should create SLA rule', async () => {
      jest.spyOn(workflowSlaService, 'createRule').mockResolvedValue({
        id: 'sla-1',
        name: 'Standard 48h SLA',
        maxDurationMinutes: 2880,
      } as any);

      const res = await request(app)
        .post('/api/v1/workflow-sla')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          name: 'Standard 48h SLA',
          workflowType: WorkflowType.JOB_OFFER,
          maxDurationMinutes: 2880,
        });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe('sla-1');
    });

    it('POST /api/v1/workflow-rules - should create workflow rule', async () => {
      jest.spyOn(workflowRulesService, 'createRule').mockResolvedValue({
        id: 'rule-1',
        name: 'Auto-Reject High Risk',
        triggerEvent: 'SUBMIT',
        conditionExpression: 'riskLevel == CRITICAL',
        actionType: 'AUTO_REJECT',
      } as any);

      const res = await request(app)
        .post('/api/v1/workflow-rules')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          name: 'Auto-Reject High Risk',
          triggerEvent: 'SUBMIT',
          conditionExpression: 'riskLevel == CRITICAL',
          actionType: 'AUTO_REJECT',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe('rule-1');
    });
  });

  // 9. Workflow Analytics & Audit API
  describe('Workflow Analytics & Audit API', () => {
    it('GET /api/v1/workflow-analytics/dashboard - should return metrics', async () => {
      jest.spyOn(workflowAnalyticsService, 'getDashboardMetrics').mockResolvedValue({
        totalWorkflows: 10,
        completedWorkflows: 8,
        slaCompliancePercent: 90,
      } as any);

      const res = await request(app)
        .get('/api/v1/workflow-analytics/dashboard')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveProperty('totalWorkflows');
      expect(res.body.data).toHaveProperty('slaCompliancePercent');
    });

    it('GET /api/v1/workflow-audit - should list immutable audit events', async () => {
      jest.spyOn(workflowAuditService, 'getAuditEvents').mockResolvedValue({
        data: [{ id: 'aud-1', eventType: WorkflowAuditEventType.CREATED } as any],
        total: 1,
      });

      const res = await request(app)
        .get('/api/v1/workflow-audit')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
    });
  });
});
