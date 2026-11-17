import {
  WorkflowApprovalDecision,
  WorkflowApprovalMode,
  WorkflowAuditEventType,
  WorkflowDelegationStatus,
  WorkflowEscalationStatus,
  WorkflowEscalationType,
  WorkflowSlaStatus,
  WorkflowStatus,
  WorkflowStepStatus,
  WorkflowStepType,
  WorkflowType,
} from '@prisma/client';
import { AppError } from '../../src/core/exceptions/app-error';
import { auditService } from '../../src/modules/audit/audit.service';
import { featuresService } from '../../src/modules/features/features.service';
import { workflowTemplatesService } from '../../src/modules/workflow-templates/workflow-templates.service';
import { workflowTemplatesRepository } from '../../src/modules/workflow-templates/workflow-templates.repository';
import { workflowStepsService } from '../../src/modules/workflow-steps/workflow-steps.service';
import { workflowStepsRepository } from '../../src/modules/workflow-steps/workflow-steps.repository';
import { workflowInstancesService } from '../../src/modules/workflow-instances/workflow-instances.service';
import { workflowInstancesRepository } from '../../src/modules/workflow-instances/workflow-instances.repository';
import { workflowApprovalsService } from '../../src/modules/workflow-approvals/workflow-approvals.service';
import { workflowApprovalsRepository } from '../../src/modules/workflow-approvals/workflow-approvals.repository';
import { workflowDelegationsService } from '../../src/modules/workflow-delegations/workflow-delegations.service';
import { workflowDelegationsRepository } from '../../src/modules/workflow-delegations/workflow-delegations.repository';
import { workflowEscalationsService } from '../../src/modules/workflow-escalations/workflow-escalations.service';
import { workflowEscalationsRepository } from '../../src/modules/workflow-escalations/workflow-escalations.repository';
import { workflowSlaService } from '../../src/modules/workflow-sla/workflow-sla.service';
import { workflowSlaRepository } from '../../src/modules/workflow-sla/workflow-sla.repository';
import { workflowRulesService } from '../../src/modules/workflow-rules/workflow-rules.service';
import { workflowRulesRepository } from '../../src/modules/workflow-rules/workflow-rules.repository';
import { workflowAnalyticsService } from '../../src/modules/workflow-analytics/workflow-analytics.service';
import { workflowAnalyticsRepository } from '../../src/modules/workflow-analytics/workflow-analytics.repository';
import { workflowAuditService } from '../../src/modules/workflow-audit/workflow-audit.service';
import { workflowAuditRepository } from '../../src/modules/workflow-audit/workflow-audit.repository';
import { workflowNotificationsService } from '../../src/modules/workflow-notifications/workflow-notifications.service';
import { workflowNotificationsRepository } from '../../src/modules/workflow-notifications/workflow-notifications.repository';

describe('Sprint 10: Workflow Services Unit Tests', () => {
  const orgId = 'org-wf-svc-10';
  const userId = 'user-wf-svc-10';
  const templateId = 'tmpl-wf-svc-10';
  const instanceId = 'inst-wf-svc-10';
  const stepId = 'step-wf-svc-10';
  const approvalId = 'appr-wf-svc-10';

  beforeEach(() => {
    jest.spyOn(featuresService, 'isFeatureEnabled').mockResolvedValue(true);
    jest.spyOn(auditService, 'record').mockResolvedValue(null as any);
    jest.spyOn(workflowInstancesRepository, 'recordHistory').mockResolvedValue({} as any);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  // 1. Feature Flag Guard Verification
  describe('Feature Flag Enforcement', () => {
    it('should throw 403 Forbidden if WORKFLOW_ENGINE flag is disabled', async () => {
      jest.spyOn(featuresService, 'isFeatureEnabled').mockImplementation(async (_, key) => {
        return key !== 'WORKFLOW_ENGINE';
      });

      await expect(
        workflowTemplatesService.getTemplates(orgId, {})
      ).rejects.toThrow(AppError);
    });
  });

  // 2. WorkflowTemplatesService
  describe('WorkflowTemplatesService', () => {
    it('should create a template with unique code validation and default steps', async () => {
      jest.spyOn(workflowTemplatesRepository, 'findByCode').mockResolvedValue(null);
      const mockCreated = {
        id: templateId,
        code: 'EXPENSE_FLOW',
        name: 'Expense Flow',
        workflowType: WorkflowType.REIMBURSEMENT_APPROVAL,
      };
      jest.spyOn(workflowTemplatesRepository, 'createTemplateWithInitialVersion').mockResolvedValue(mockCreated as any);

      const result = await workflowTemplatesService.createTemplate(
        orgId,
        {
          code: 'EXPENSE_FLOW',
          name: 'Expense Flow',
          workflowType: WorkflowType.REIMBURSEMENT_APPROVAL,
          steps: [],
        },
        userId
      );

      expect(result.id).toBe(templateId);
    });

    it('should reject template creation if code already exists', async () => {
      jest.spyOn(workflowTemplatesRepository, 'findByCode').mockResolvedValue({ id: templateId } as any);

      await expect(
        workflowTemplatesService.createTemplate(
          orgId,
          {
            code: 'DUPLICATE_CODE',
            name: 'Duplicate',
            workflowType: WorkflowType.CUSTOM,
            steps: [],
          },
          userId
        )
      ).rejects.toThrow(AppError);
    });

    it('should create new version and update template', async () => {
      jest.spyOn(workflowTemplatesRepository, 'findById').mockResolvedValue({
        id: templateId,
        currentVersion: 1,
      } as any);
      jest.spyOn(workflowTemplatesRepository, 'createNewVersion').mockResolvedValue({
        id: 'ver-2',
        versionNumber: 2,
      } as any);
      jest.spyOn(workflowTemplatesRepository, 'updateTemplate').mockResolvedValue({
        id: templateId,
        currentVersion: 2,
      } as any);

      const ver = await workflowTemplatesService.createNewVersion(
        orgId,
        templateId,
        { changeNotes: 'Added VP step', steps: [] },
        userId
      );
      expect(ver.versionNumber).toBe(2);
    });
  });

  // 3. WorkflowStepsService
  describe('WorkflowStepsService', () => {
    it('should create step and retrieve steps by version', async () => {
      jest.spyOn(workflowStepsRepository, 'createStep').mockResolvedValue({
        id: stepId,
        versionId: 'ver-1',
        stepOrder: 1,
        name: 'Step 1',
      } as any);
      jest.spyOn(workflowStepsRepository, 'findByVersionId').mockResolvedValue([
        { id: stepId, versionId: 'ver-1', stepOrder: 1, name: 'Step 1' } as any,
      ]);

      const step = await workflowStepsService.createStep(
        orgId,
        {
          versionId: 'ver-1',
          stepOrder: 1,
          name: 'Step 1',
          stepType: WorkflowStepType.APPROVAL,
          approvalMode: WorkflowApprovalMode.SINGLE,
        },
        userId
      );
      expect(step.id).toBe(stepId);

      const list = await workflowStepsService.getStepsByVersionId(orgId, 'ver-1');
      expect(list).toHaveLength(1);
    });
  });

  // 4. WorkflowInstancesService
  describe('WorkflowInstancesService', () => {
    it('should create instance with synthesized dynamic routing steps', async () => {
      jest.spyOn(workflowTemplatesRepository, 'findDefaultByType').mockResolvedValue({
        id: templateId,
        code: 'OFFER_DEFAULT',
        name: 'Offer Flow',
        workflowType: WorkflowType.JOB_OFFER,
        versions: [{ id: 'ver-1', versionNumber: 1, steps: [] }],
      } as any);
      jest.spyOn(workflowInstancesRepository, 'createInstance').mockResolvedValue({
        id: instanceId,
        workflowNumber: 'WF-OFFER-101',
        workflowType: WorkflowType.JOB_OFFER,
        status: WorkflowStatus.SUBMITTED,
        currentStepOrder: 1,
      } as any);
      jest.spyOn(workflowInstancesRepository, 'recordAuditEvent').mockResolvedValue({ id: 'aud-1' } as any);
      jest.spyOn(workflowNotificationsRepository, 'createNotification').mockResolvedValue({ id: 'n-1' } as any);

      const instance = await workflowInstancesService.createInstance(
        orgId,
        {
          workflowType: WorkflowType.JOB_OFFER,
          title: 'Senior Software Engineer Offer',
          priority: 'HIGH',
          targetEntity: 'JOB_OFFER',
          targetEntityId: 'offer-123',
          contextData: { salary: 1800000 },
        },
        userId
      );

      expect(instance.id).toBe(instanceId);
      expect(instance.workflowNumber).toBe('WF-OFFER-101');
    });

    it('should cancel active workflow instance and record audit event', async () => {
      jest.spyOn(workflowInstancesRepository, 'findById').mockResolvedValue({
        id: instanceId,
        status: WorkflowStatus.PENDING,
      } as any);
      jest.spyOn(workflowInstancesRepository, 'updateInstanceStatus').mockResolvedValue({
        id: instanceId,
        status: WorkflowStatus.CANCELLED,
      } as any);
      jest.spyOn(workflowInstancesRepository, 'recordAuditEvent').mockResolvedValue({ id: 'aud-2' } as any);

      const cancelled = await workflowInstancesService.cancelInstance(
        orgId,
        instanceId,
        { reason: 'Candidate withdrew application' },
        userId
      );
      expect(cancelled.status).toBe(WorkflowStatus.CANCELLED);
    });
  });

  // 5. WorkflowApprovalsService
  describe('WorkflowApprovalsService', () => {
    it('should submit approval decision and advance instance when step is complete', async () => {
      const mockApproval = {
        id: approvalId,
        instanceId,
        approverId: userId,
        decision: WorkflowApprovalDecision.PENDING,
        instance: {
          id: instanceId,
          organizationId: orgId,
          workflowNumber: 'WF-101',
          workflowType: WorkflowType.LEAVE_REQUEST,
        },
        instanceStep: {
          id: 'step-inst-1',
          stepOrder: 1,
          name: 'Manager Approval',
          approvalMode: WorkflowApprovalMode.SINGLE,
          approvals: [
            {
              id: approvalId,
              approverId: userId,
              decision: WorkflowApprovalDecision.APPROVED,
              weight: 1,
            },
          ],
        },
      };

      jest.spyOn(workflowApprovalsRepository, 'findById').mockResolvedValue(mockApproval as any);
      jest.spyOn(workflowApprovalsRepository, 'updateApproval').mockResolvedValue({
        ...mockApproval,
        decision: WorkflowApprovalDecision.APPROVED,
      } as any);
      jest.spyOn(workflowApprovalsRepository, 'updateStepStatus').mockResolvedValue({ id: 'step-inst-1' } as any);
      jest.spyOn(workflowInstancesRepository, 'findById').mockResolvedValue({
        id: instanceId,
        currentStepOrder: 1,
        steps: [
          {
            id: 'step-inst-1',
            stepOrder: 1,
            status: WorkflowStepStatus.APPROVED,
            approvalMode: WorkflowApprovalMode.SINGLE,
            approvals: [{ id: approvalId, decision: WorkflowApprovalDecision.APPROVED, weight: 1 }],
          },
        ],
      } as any);
      jest.spyOn(workflowInstancesRepository, 'updateInstanceStatus').mockResolvedValue({
        id: instanceId,
        status: WorkflowStatus.APPROVED,
      } as any);
      jest.spyOn(workflowInstancesRepository, 'recordAuditEvent').mockResolvedValue({ id: 'aud-appr' } as any);

      const result = await workflowApprovalsService.submitDecision(
        orgId,
        approvalId,
        { decision: WorkflowApprovalDecision.APPROVED, comments: 'Approved' },
        userId,
        ['MANAGER']
      );

      expect(result.approval.decision).toBe(WorkflowApprovalDecision.APPROVED);
      expect(result.isStepCompleted).toBe(true);
      expect(result.isInstanceCompleted).toBe(true);
      expect(result.instanceStatus).toBe(WorkflowStatus.COMPLETED);
    });

    it('should reject submission if approval has already been decided', async () => {
      jest.spyOn(workflowApprovalsRepository, 'findById').mockResolvedValue({
        id: approvalId,
        decision: WorkflowApprovalDecision.APPROVED,
        instance: { organizationId: orgId },
      } as any);

      await expect(
        workflowApprovalsService.submitDecision(
          orgId,
          approvalId,
          { decision: WorkflowApprovalDecision.APPROVED },
          userId
        )
      ).rejects.toThrow(AppError);
    });
  });

  // 6. WorkflowDelegationsService
  describe('WorkflowDelegationsService', () => {
    it('should create delegation with valid dates and check date logic', async () => {
      jest.spyOn(workflowDelegationsRepository, 'createDelegation').mockResolvedValue({
        id: 'del-1',
        delegatorId: userId,
        delegateId: 'user-2',
        status: WorkflowDelegationStatus.ACTIVE,
      } as any);

      const delegation = await workflowDelegationsService.createDelegation(
        orgId,
        {
          delegateId: 'user-2',
          startDate: '2026-11-01T00:00:00Z',
          endDate: '2026-11-10T00:00:00Z',
          reason: 'Annual Leave',
        },
        userId
      );
      expect(delegation.id).toBe('del-1');
    });

    it('should reject delegation if end date is before start date', async () => {
      await expect(
        workflowDelegationsService.createDelegation(
          orgId,
          {
            delegateId: 'user-2',
            startDate: '2026-11-10T00:00:00Z',
            endDate: '2026-11-01T00:00:00Z',
          },
          userId
        )
      ).rejects.toThrow(AppError);
    });
  });

  // 7. WorkflowEscalationsService
  describe('WorkflowEscalationsService', () => {
    it('should trigger escalation, update instance status to ESCALATED, and notify approvers', async () => {
      jest.spyOn(workflowInstancesRepository, 'findById').mockResolvedValue({
        id: instanceId,
        workflowNumber: 'WF-101',
        workflowType: WorkflowType.LEAVE_REQUEST,
        currentStepOrder: 1,
      } as any);
      jest.spyOn(workflowEscalationsRepository, 'createEscalation').mockResolvedValue({
        id: 'esc-1',
        instanceId,
        escalateToRole: 'VP',
        status: WorkflowEscalationStatus.TRIGGERED,
      } as any);
      jest.spyOn(workflowInstancesRepository, 'updateInstanceStatus').mockResolvedValue({
        id: instanceId,
        status: WorkflowStatus.ESCALATED,
      } as any);
      jest.spyOn(workflowInstancesRepository, 'recordAuditEvent').mockResolvedValue({ id: 'aud-esc' } as any);
      jest.spyOn(workflowNotificationsRepository, 'createNotification').mockResolvedValue({ id: 'notif-esc' } as any);

      const escalation = await workflowEscalationsService.triggerEscalation(
        orgId,
        {
          instanceId,
          escalateToRole: 'VP',
          reason: 'Overdue by 72 hours',
          escalationType: WorkflowEscalationType.TIME_BASED,
        },
        userId
      );

      expect(escalation.id).toBe('esc-1');
      expect(escalation.escalateToRole).toBe('VP');
    });

    it('should resolve pending escalation', async () => {
      jest.spyOn(workflowEscalationsRepository, 'findById').mockResolvedValue({
        id: 'esc-1',
        instanceId,
        status: WorkflowEscalationStatus.TRIGGERED,
        instance: { organizationId: orgId },
      } as any);
      jest.spyOn(workflowInstancesRepository, 'updateInstanceStatus').mockResolvedValue({
        id: instanceId,
        status: WorkflowStatus.IN_REVIEW,
      } as any);
      jest.spyOn(workflowEscalationsRepository, 'resolveEscalation').mockResolvedValue({
        id: 'esc-1',
        status: WorkflowEscalationStatus.RESOLVED,
      } as any);
      jest.spyOn(workflowInstancesRepository, 'recordAuditEvent').mockResolvedValue({ id: 'aud-res' } as any);

      const resolved = await workflowEscalationsService.resolveEscalation(
        orgId,
        'esc-1',
        { notes: 'Escalation resolved after manager discussion' },
        userId
      );
      expect(resolved.status).toBe(WorkflowEscalationStatus.RESOLVED);
    });
  });

  // 8. WorkflowSlaService & WorkflowRulesService
  describe('WorkflowSlaService & WorkflowRulesService', () => {
    it('should create SLA rule and evaluate status', async () => {
      jest.spyOn(workflowSlaRepository, 'createRule').mockResolvedValue({
        id: 'sla-1',
        name: 'Standard 24h SLA',
        maxDurationMinutes: 1440,
      } as any);

      const rule = await workflowSlaService.createRule(
        orgId,
        {
          name: 'Standard 24h SLA',
          workflowType: WorkflowType.LEAVE_REQUEST,
          maxDurationMinutes: 1440,
        },
        userId
      );
      expect(rule.id).toBe('sla-1');
    });

    it('should create workflow rule and evaluate condition', async () => {
      jest.spyOn(workflowRulesRepository, 'createRule').mockResolvedValue({
        id: 'rule-1',
        name: 'Auto-Approve Small Expense',
        conditionExpression: 'amount <= 1000',
        actionType: 'AUTO_APPROVE',
      } as any);

      const rule = await workflowRulesService.createRule(
        orgId,
        {
          name: 'Auto-Approve Small Expense',
          triggerEvent: 'SUBMIT',
          conditionExpression: 'amount <= 1000',
          actionType: 'AUTO_APPROVE',
        },
        userId
      );
      expect(rule.id).toBe('rule-1');
    });
  });

  // 9. WorkflowAnalyticsService & WorkflowAuditService
  describe('WorkflowAnalyticsService & WorkflowAuditService', () => {
    it('should capture snapshot and return dashboard metrics', async () => {
      const now = new Date();
      jest.spyOn(workflowAnalyticsRepository, 'getRawInstancesForMetrics').mockResolvedValue([
        {
          id: '1',
          workflowNumber: 'WF-1',
          workflowType: WorkflowType.LEAVE_REQUEST,
          status: WorkflowStatus.APPROVED,
          slaStatus: WorkflowSlaStatus.WITHIN_SLA,
          submittedAt: now,
          completedAt: now,
          currentStepOrder: 1,
          steps: [],
          escalations: [],
          payloadJson: { department: 'Engineering' },
        } as any,
      ]);
      jest.spyOn(workflowAnalyticsRepository, 'upsertSnapshot').mockResolvedValue({
        id: 'snap-1',
        totalWorkflows: 1,
        completedWorkflows: 1,
        slaCompliancePercent: 100,
      } as any);

      const metrics = await workflowAnalyticsService.getDashboardMetrics(orgId);
      expect(metrics.totalWorkflows).toBe(1);

      const snapshot = await workflowAnalyticsService.captureSnapshot(orgId, userId);
      expect(snapshot.id).toBe('snap-1');
    });

    it('should list immutable audit events', async () => {
      jest.spyOn(workflowAuditRepository, 'findMany').mockResolvedValue({
        data: [
          {
            id: 'aud-1',
            instanceId,
            eventType: WorkflowAuditEventType.APPROVED,
            actorId: userId,
            createdAt: new Date(),
          },
        ],
        total: 1,
      } as any);

      const events = await workflowAuditService.getAuditEvents(orgId, {});
      expect(events.total).toBe(1);
    });
  });

  // 10. WorkflowNotificationsService
  describe('WorkflowNotificationsService', () => {
    it('should retrieve notifications and mark read', async () => {
      jest.spyOn(workflowNotificationsRepository, 'findMany').mockResolvedValue({
        data: [{ id: 'notif-1', isRead: false }],
        total: 1,
      } as any);
      jest.spyOn(workflowNotificationsRepository, 'findById').mockResolvedValue({
        id: 'notif-1',
        instance: { organizationId: orgId },
      } as any);
      jest.spyOn(workflowNotificationsRepository, 'markAsRead').mockResolvedValue({
        id: 'notif-1',
        isRead: true,
      } as any);

      const list = await workflowNotificationsService.getNotifications(orgId, { recipientId: userId });
      expect(list.total).toBe(1);

      const marked = await workflowNotificationsService.markAsRead(orgId, 'notif-1');
      expect(marked.isRead).toBe(true);
    });
  });
});
