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
import { prisma } from '../../src/config/database';
import { workflowTemplatesRepository } from '../../src/modules/workflow-templates/workflow-templates.repository';
import { workflowStepsRepository } from '../../src/modules/workflow-steps/workflow-steps.repository';
import { workflowInstancesRepository } from '../../src/modules/workflow-instances/workflow-instances.repository';
import { workflowApprovalsRepository } from '../../src/modules/workflow-approvals/workflow-approvals.repository';
import { workflowDelegationsRepository } from '../../src/modules/workflow-delegations/workflow-delegations.repository';
import { workflowEscalationsRepository } from '../../src/modules/workflow-escalations/workflow-escalations.repository';
import { workflowSlaRepository } from '../../src/modules/workflow-sla/workflow-sla.repository';
import { workflowRulesRepository } from '../../src/modules/workflow-rules/workflow-rules.repository';
import { workflowAnalyticsRepository } from '../../src/modules/workflow-analytics/workflow-analytics.repository';
import { workflowAuditRepository } from '../../src/modules/workflow-audit/workflow-audit.repository';
import { workflowNotificationsRepository } from '../../src/modules/workflow-notifications/workflow-notifications.repository';

describe('Sprint 10: Workflow Repositories Unit Tests', () => {
  const orgId = 'org-wf-repo-10';
  const userId = 'user-wf-repo-10';
  const templateId = 'tmpl-wf-repo-10';
  const instanceId = 'inst-wf-repo-10';
  const stepId = 'step-wf-repo-10';
  const approvalId = 'appr-wf-repo-10';

  afterEach(() => {
    jest.restoreAllMocks();
  });

  // 1. WorkflowTemplatesRepository
  describe('WorkflowTemplatesRepository', () => {
    it('should create template and versions', async () => {
      const mockTemplate = {
        id: templateId,
        organizationId: orgId,
        code: 'LEAVE_V1',
        name: 'Leave Approval',
        workflowType: WorkflowType.LEAVE_REQUEST,
        currentVersion: 1,
      };

      jest.spyOn(prisma.workflowTemplate, 'create').mockResolvedValue(mockTemplate as any);
      jest.spyOn(prisma.workflowTemplate, 'findFirst').mockResolvedValue(mockTemplate as any);
      jest.spyOn(prisma.workflowTemplate, 'findUnique').mockResolvedValue(mockTemplate as any);
      jest.spyOn(prisma.workflowTemplate, 'findMany').mockResolvedValue([mockTemplate] as any);
      jest.spyOn(prisma.workflowTemplate, 'count').mockResolvedValue(1);

      const created = await workflowTemplatesRepository.createTemplateWithInitialVersion(orgId, {
        code: 'LEAVE_V1',
        name: 'Leave Approval',
        workflowType: WorkflowType.LEAVE_REQUEST,
        steps: [],
      });
      expect(created.id).toBe(templateId);

      const found = await workflowTemplatesRepository.findById(orgId, templateId);
      expect(found?.code).toBe('LEAVE_V1');

      const byCode = await workflowTemplatesRepository.findByCode(orgId, 'LEAVE_V1');
      expect(byCode?.id).toBe(templateId);

      const list = await workflowTemplatesRepository.findMany(orgId, { page: 1, limit: 10 });
      expect(list.total).toBe(1);
    });

    it('should update and delete template', async () => {
      jest.spyOn(prisma.workflowTemplate, 'update').mockResolvedValue({ id: templateId, name: 'Updated' } as any);
      jest.spyOn(prisma.workflowTemplate, 'delete').mockResolvedValue({ id: templateId } as any);

      const updated = await workflowTemplatesRepository.updateTemplate(orgId, templateId, { name: 'Updated' });
      expect(updated.name).toBe('Updated');

      const deleted = await workflowTemplatesRepository.deleteTemplate(orgId, templateId);
      expect(deleted.id).toBe(templateId);
    });
  });

  // 2. WorkflowStepsRepository
  describe('WorkflowStepsRepository', () => {
    it('should create, find, update and delete workflow step', async () => {
      const mockStep = {
        id: stepId,
        versionId: 'ver-1',
        stepOrder: 1,
        name: 'Manager Review',
        stepType: WorkflowStepType.APPROVAL,
        approvalMode: WorkflowApprovalMode.SINGLE,
      };

      jest.spyOn(prisma.workflowStep, 'create').mockResolvedValue(mockStep as any);
      jest.spyOn(prisma.workflowStep, 'findUnique').mockResolvedValue(mockStep as any);
      jest.spyOn(prisma.workflowStep, 'findMany').mockResolvedValue([mockStep] as any);
      jest.spyOn(prisma.workflowStep, 'update').mockResolvedValue({ ...mockStep, name: 'Director Review' } as any);
      jest.spyOn(prisma.workflowStep, 'delete').mockResolvedValue(mockStep as any);

      const created = await workflowStepsRepository.createStep({
        versionId: 'ver-1',
        stepOrder: 1,
        name: 'Manager Review',
        stepType: WorkflowStepType.APPROVAL,
        approvalMode: WorkflowApprovalMode.SINGLE,
      });
      expect(created.id).toBe(stepId);

      const found = await workflowStepsRepository.findById(stepId);
      expect(found?.name).toBe('Manager Review');

      const list = await workflowStepsRepository.findByVersionId('ver-1');
      expect(list).toHaveLength(1);

      const updated = await workflowStepsRepository.updateStep(stepId, { name: 'Director Review' });
      expect(updated.name).toBe('Director Review');

      const deleted = await workflowStepsRepository.deleteStep(stepId);
      expect(deleted.id).toBe(stepId);
    });
  });

  // 3. WorkflowInstancesRepository
  describe('WorkflowInstancesRepository', () => {
    it('should create instance with steps and find by id / number', async () => {
      const mockInstance = {
        id: instanceId,
        organizationId: orgId,
        workflowNumber: 'WF-2026-0001',
        title: 'Promotion Request',
        workflowType: WorkflowType.PROMOTION_REQUEST,
        status: WorkflowStatus.SUBMITTED,
        currentStepOrder: 1,
      };

      jest.spyOn(prisma.workflowInstance, 'create').mockResolvedValue(mockInstance as any);
      jest.spyOn(prisma.workflowInstance, 'findFirst').mockResolvedValue(mockInstance as any);
      jest.spyOn(prisma.workflowInstance, 'findMany').mockResolvedValue([mockInstance] as any);
      jest.spyOn(prisma.workflowInstance, 'count').mockResolvedValue(1);
      jest.spyOn(prisma.workflowInstance, 'update').mockResolvedValue({ ...mockInstance, status: WorkflowStatus.APPROVED } as any);

      const created = await workflowInstancesRepository.createInstance({
        organizationId: orgId,
        templateId,
        versionId: 'ver-1',
        workflowNumber: 'WF-2026-0001',
        title: 'Promotion Request',
        workflowType: WorkflowType.PROMOTION_REQUEST,
        requesterId: userId,
        targetEntity: 'EMPLOYEE',
        targetEntityId: 'emp-1',
        steps: [],
      });
      expect(created.id).toBe(instanceId);

      const found = await workflowInstancesRepository.findById(orgId, instanceId);
      expect(found?.workflowNumber).toBe('WF-2026-0001');

      const byNum = await workflowInstancesRepository.findByWorkflowNumber(orgId, 'WF-2026-0001');
      expect(byNum?.id).toBe(instanceId);

      const list = await workflowInstancesRepository.findMany(orgId, { page: 1, limit: 10 });
      expect(list.total).toBe(1);

      const updated = await workflowInstancesRepository.updateInstanceStatus(instanceId, WorkflowStatus.APPROVED);
      expect(updated.status).toBe(WorkflowStatus.APPROVED);
    });

    it('should record audit event and add comments', async () => {
      jest.spyOn(prisma.workflowAuditEvent, 'create').mockResolvedValue({ id: 'aud-1' } as any);
      jest.spyOn(prisma.workflowComment, 'create').mockResolvedValue({ id: 'comm-1', commentText: 'Looks good' } as any);

      const aud = await workflowInstancesRepository.recordAuditEvent({
        instanceId,
        eventType: WorkflowAuditEventType.APPROVED,
        actorId: userId,
      });
      expect(aud.id).toBe('aud-1');

      const comm = await workflowInstancesRepository.addComment({
        instanceId,
        authorId: userId,
        commentText: 'Looks good',
      });
      expect(comm.commentText).toBe('Looks good');
    });
  });

  // 4. WorkflowApprovalsRepository
  describe('WorkflowApprovalsRepository', () => {
    it('should find pending approvals and update approval', async () => {
      const mockApproval = {
        id: approvalId,
        instanceId,
        approverId: userId,
        decision: WorkflowApprovalDecision.PENDING,
      };

      jest.spyOn(prisma.workflowApproval, 'findUnique').mockResolvedValue(mockApproval as any);
      jest.spyOn(prisma.workflowApproval, 'findMany').mockResolvedValue([mockApproval] as any);
      jest.spyOn(prisma.workflowApproval, 'count').mockResolvedValue(1);
      jest.spyOn(prisma.workflowApproval, 'update').mockResolvedValue({
        ...mockApproval,
        decision: WorkflowApprovalDecision.APPROVED,
        decidedAt: new Date(),
      } as any);
      jest.spyOn(prisma.workflowInstanceStep, 'update').mockResolvedValue({ id: 'step-inst-1', status: WorkflowStepStatus.APPROVED } as any);

      const found = await workflowApprovalsRepository.findById(approvalId);
      expect(found?.id).toBe(approvalId);

      const pending = await workflowApprovalsRepository.findPendingApprovals(orgId, {});
      expect(pending.total).toBe(1);

      const decided = await workflowApprovalsRepository.updateApproval(
        approvalId,
        {
          decision: WorkflowApprovalDecision.APPROVED,
          comments: 'Approved by user',
          decidedAt: new Date(),
        }
      );
      expect(decided.decision).toBe(WorkflowApprovalDecision.APPROVED);

      const stepUpdated = await workflowApprovalsRepository.updateStepStatus('step-inst-1', WorkflowStepStatus.APPROVED);
      expect(stepUpdated.status).toBe(WorkflowStepStatus.APPROVED);
    });
  });

  // 5. WorkflowDelegationsRepository
  describe('WorkflowDelegationsRepository', () => {
    it('should create delegation, query active delegations, and revoke', async () => {
      const mockDelegation = {
        id: 'del-1',
        organizationId: orgId,
        delegatorId: userId,
        delegateId: 'user-delegate-1',
        status: WorkflowDelegationStatus.ACTIVE,
        startDate: new Date(),
        endDate: new Date(Date.now() + 86400000),
      };

      jest.spyOn(prisma.workflowDelegation, 'create').mockResolvedValue(mockDelegation as any);
      jest.spyOn(prisma.workflowDelegation, 'findFirst').mockResolvedValue(mockDelegation as any);
      jest.spyOn(prisma.workflowDelegation, 'findMany').mockResolvedValue([mockDelegation] as any);
      jest.spyOn(prisma.workflowDelegation, 'count').mockResolvedValue(1);
      jest.spyOn(prisma.workflowDelegation, 'update').mockResolvedValue({
        ...mockDelegation,
        status: WorkflowDelegationStatus.REVOKED,
      } as any);

      const created = await workflowDelegationsRepository.createDelegation(orgId, userId, {
        delegateId: 'user-delegate-1',
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 86400000).toISOString(),
      });
      expect(created.id).toBe('del-1');

      const actives = await workflowDelegationsRepository.findActiveDelegationsForDelegator(orgId, userId);
      expect(actives).toHaveLength(1);

      const list = await workflowDelegationsRepository.findMany(orgId, {});
      expect(list.total).toBe(1);

      const revoked = await workflowDelegationsRepository.revokeDelegation('del-1', 'Cancelled by delegator');
      expect(revoked.status).toBe(WorkflowDelegationStatus.REVOKED);
    });
  });

  // 6. WorkflowEscalationsRepository
  describe('WorkflowEscalationsRepository', () => {
    it('should create escalation, find by id and list, and resolve escalation', async () => {
      const mockEscalation = {
        id: 'esc-1',
        instanceId,
        escalateToRole: 'VP',
        status: WorkflowEscalationStatus.TRIGGERED,
        escalationType: WorkflowEscalationType.TIME_BASED,
      };

      jest.spyOn(prisma.workflowEscalation, 'create').mockResolvedValue(mockEscalation as any);
      jest.spyOn(prisma.workflowEscalation, 'findUnique').mockResolvedValue(mockEscalation as any);
      jest.spyOn(prisma.workflowEscalation, 'findMany').mockResolvedValue([mockEscalation] as any);
      jest.spyOn(prisma.workflowEscalation, 'count').mockResolvedValue(1);
      jest.spyOn(prisma.workflowEscalation, 'update').mockResolvedValue({
        ...mockEscalation,
        status: WorkflowEscalationStatus.RESOLVED,
        resolvedAt: new Date(),
      } as any);

      const created = await workflowEscalationsRepository.createEscalation({
        instanceId,
        escalateToRole: 'VP',
        reason: 'SLA overdue',
      });
      expect(created.id).toBe('esc-1');

      const found = await workflowEscalationsRepository.findById('esc-1');
      expect(found?.escalateToRole).toBe('VP');

      const list = await workflowEscalationsRepository.findMany(orgId, {});
      expect(list.total).toBe(1);

      const resolved = await workflowEscalationsRepository.resolveEscalation('esc-1', 'Resolved by VP');
      expect(resolved.status).toBe(WorkflowEscalationStatus.RESOLVED);
    });
  });

  // 7. WorkflowSlaRepository
  describe('WorkflowSlaRepository', () => {
    it('should create SLA rule, find by id and workflow, and update', async () => {
      const mockRule = {
        id: 'sla-1',
        organizationId: orgId,
        name: 'Leave 24h SLA',
        workflowType: WorkflowType.LEAVE_REQUEST,
        maxDurationMinutes: 1440,
        warningThresholdPercent: 80,
        isActive: true,
      };

      jest.spyOn(prisma.workflowSlaRule, 'create').mockResolvedValue(mockRule as any);
      jest.spyOn(prisma.workflowSlaRule, 'findFirst').mockResolvedValue(mockRule as any);
      jest.spyOn(prisma.workflowSlaRule, 'findMany').mockResolvedValue([mockRule] as any);
      jest.spyOn(prisma.workflowSlaRule, 'count').mockResolvedValue(1);
      jest.spyOn(prisma.workflowSlaRule, 'update').mockResolvedValue({ ...mockRule, maxDurationMinutes: 2880 } as any);

      const created = await workflowSlaRepository.createRule(orgId, {
        name: 'Leave 24h SLA',
        workflowType: WorkflowType.LEAVE_REQUEST,
        maxDurationMinutes: 1440,
      });
      expect(created.id).toBe('sla-1');

      const found = await workflowSlaRepository.findById(orgId, 'sla-1');
      expect(found?.maxDurationMinutes).toBe(1440);

      const list = await workflowSlaRepository.findMany(orgId, { workflowType: WorkflowType.LEAVE_REQUEST });
      expect(list.total).toBe(1);

      const updated = await workflowSlaRepository.updateRule(orgId, 'sla-1', { maxDurationMinutes: 2880 });
      expect(updated.maxDurationMinutes).toBe(2880);
    });
  });

  // 8. WorkflowRulesRepository
  describe('WorkflowRulesRepository', () => {
    it('should create workflow rule, find by template, and update', async () => {
      const mockRule = {
        id: 'rule-1',
        organizationId: orgId,
        templateId,
        name: 'High Amount Rule',
        triggerEvent: 'SUBMIT',
        conditionExpression: 'amount > 100000',
        actionType: 'REQUIRE_VP',
        isActive: true,
      };

      jest.spyOn(prisma.workflowRule, 'create').mockResolvedValue(mockRule as any);
      jest.spyOn(prisma.workflowRule, 'findFirst').mockResolvedValue(mockRule as any);
      jest.spyOn(prisma.workflowRule, 'findMany').mockResolvedValue([mockRule] as any);
      jest.spyOn(prisma.workflowRule, 'count').mockResolvedValue(1);
      jest.spyOn(prisma.workflowRule, 'update').mockResolvedValue({ ...mockRule, name: 'Renamed Rule' } as any);

      const created = await workflowRulesRepository.createRule(orgId, {
        templateId,
        name: 'High Amount Rule',
        triggerEvent: 'SUBMIT',
        conditionExpression: 'amount > 100000',
        actionType: 'REQUIRE_VP',
      });
      expect(created.id).toBe('rule-1');

      const found = await workflowRulesRepository.findById(orgId, 'rule-1');
      expect(found?.name).toBe('High Amount Rule');

      const rules = await workflowRulesRepository.findMany(orgId, { templateId });
      expect(rules.total).toBe(1);

      const updated = await workflowRulesRepository.updateRule(orgId, 'rule-1', { name: 'Renamed Rule' });
      expect(updated.name).toBe('Renamed Rule');
    });
  });

  // 9. WorkflowAnalyticsRepository & WorkflowAuditRepository
  describe('WorkflowAnalytics & WorkflowAudit Repositories', () => {
    it('should upsert snapshot and fetch snapshots', async () => {
      const mockSnapshot = {
        id: 'snap-1',
        organizationId: orgId,
        totalWorkflows: 10,
        completedWorkflows: 8,
        slaCompliancePercent: 90,
      };

      jest.spyOn(prisma.workflowAnalyticsSnapshot, 'upsert').mockResolvedValue(mockSnapshot as any);
      jest.spyOn(prisma.workflowAnalyticsSnapshot, 'findMany').mockResolvedValue([mockSnapshot] as any);

      const snap = await workflowAnalyticsRepository.upsertSnapshot(orgId, new Date(), {
        totalWorkflows: 10,
        completedWorkflows: 8,
        rejectedWorkflows: 1,
        escalatedWorkflows: 1,
        pendingWorkflows: 1,
        slaCompliancePercent: 90,
        averageCycleTimeHours: 12,
        medianCycleTimeHours: 10,
        approvalBottlenecks: [],
        departmentApprovalSpeed: [],
        topDelays: [],
        topEscalations: [],
        typeBreakdown: {},
      });
      expect(snap.id).toBe('snap-1');

      const list = await workflowAnalyticsRepository.getSnapshots(orgId, 10);
      expect(list).toHaveLength(1);
    });

    it('should list audit events and fetch event by id', async () => {
      const mockEvent = {
        id: 'evt-1',
        instanceId,
        eventType: WorkflowAuditEventType.SUBMITTED,
        actorId: userId,
      };

      jest.spyOn(prisma.workflowAuditEvent, 'findMany').mockResolvedValue([mockEvent] as any);
      jest.spyOn(prisma.workflowAuditEvent, 'count').mockResolvedValue(1);
      jest.spyOn(prisma.workflowAuditEvent, 'findFirst').mockResolvedValue(mockEvent as any);

      const events = await workflowAuditRepository.findMany(orgId, { page: 1, limit: 10 });
      expect(events.total).toBe(1);

      const found = await workflowAuditRepository.findById(orgId, 'evt-1');
      expect(found?.id).toBe('evt-1');
    });
  });

  // 10. WorkflowNotificationsRepository
  describe('WorkflowNotificationsRepository', () => {
    it('should create notification, fetch unread, and mark as read', async () => {
      const mockNotif = {
        id: 'notif-1',
        instanceId,
        recipientId: userId,
        title: 'Action Required',
        isRead: false,
      };

      jest.spyOn(prisma.workflowNotification, 'create').mockResolvedValue(mockNotif as any);
      jest.spyOn(prisma.workflowNotification, 'findMany').mockResolvedValue([mockNotif] as any);
      jest.spyOn(prisma.workflowNotification, 'count').mockResolvedValue(1);
      jest.spyOn(prisma.workflowNotification, 'update').mockResolvedValue({ ...mockNotif, isRead: true } as any);

      const created = await workflowNotificationsRepository.createNotification({
        instanceId,
        recipientId: userId,
        title: 'Action Required',
        message: 'Please review',
        notificationType: 'APPROVAL' as any,
      });
      expect(created.id).toBe('notif-1');

      const unread = await workflowNotificationsRepository.findMany(orgId, { recipientId: userId, isRead: false });
      expect(unread.total).toBe(1);

      const read = await workflowNotificationsRepository.markAsRead('notif-1');
      expect(read.isRead).toBe(true);
    });
  });
});
