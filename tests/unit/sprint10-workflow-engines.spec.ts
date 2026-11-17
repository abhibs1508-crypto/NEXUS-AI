import {
  WorkflowApprovalDecision,
  WorkflowApprovalMode,
  WorkflowNotificationType,
  WorkflowSlaStatus,
  WorkflowStatus,
  WorkflowStepStatus,
  WorkflowStepType,
  WorkflowType,
} from '@prisma/client';
import {
  workflowApprovalEngine,
  workflowRoutingEngine,
  workflowRuleEngine,
  workflowEscalationEngine,
  workflowSlaEngine,
  workflowDelegationEngine,
  workflowAnalyticsEngine,
  workflowNotificationEngine,
} from '../../src/modules/workflow-engines';

describe('Sprint 10: Workflow Business Engines Unit Tests', () => {
  // 1. WorkflowApprovalEngine
  describe('WorkflowApprovalEngine', () => {
    describe('validateTransition', () => {
      it('should allow valid transitions', () => {
        expect(workflowApprovalEngine.validateTransition(WorkflowStatus.DRAFT, WorkflowStatus.SUBMITTED).isValid).toBe(true);
        expect(workflowApprovalEngine.validateTransition(WorkflowStatus.SUBMITTED, WorkflowStatus.PENDING).isValid).toBe(true);
        expect(workflowApprovalEngine.validateTransition(WorkflowStatus.PENDING, WorkflowStatus.IN_REVIEW).isValid).toBe(true);
        expect(workflowApprovalEngine.validateTransition(WorkflowStatus.IN_REVIEW, WorkflowStatus.APPROVED).isValid).toBe(true);
        expect(workflowApprovalEngine.validateTransition(WorkflowStatus.IN_REVIEW, WorkflowStatus.REJECTED).isValid).toBe(true);
        expect(workflowApprovalEngine.validateTransition(WorkflowStatus.PENDING, WorkflowStatus.CANCELLED).isValid).toBe(true);
        expect(workflowApprovalEngine.validateTransition(WorkflowStatus.PENDING, WorkflowStatus.ESCALATED).isValid).toBe(true);
        expect(workflowApprovalEngine.validateTransition(WorkflowStatus.APPROVED, WorkflowStatus.COMPLETED).isValid).toBe(true);
      });

      it('should disallow invalid transitions', () => {
        expect(workflowApprovalEngine.validateTransition(WorkflowStatus.APPROVED, WorkflowStatus.PENDING).isValid).toBe(false);
        expect(workflowApprovalEngine.validateTransition(WorkflowStatus.REJECTED, WorkflowStatus.APPROVED).isValid).toBe(false);
        expect(workflowApprovalEngine.validateTransition(WorkflowStatus.COMPLETED, WorkflowStatus.IN_REVIEW).isValid).toBe(false);
        expect(workflowApprovalEngine.validateTransition(WorkflowStatus.CANCELLED, WorkflowStatus.SUBMITTED).isValid).toBe(false);
      });
    });

    describe('evaluateStepApprovals - SINGLE mode', () => {
      it('should approve step on single APPROVED decision', () => {
        const result = workflowApprovalEngine.evaluateStepApprovals(WorkflowApprovalMode.SINGLE, [
          {
            id: 'app-1',
            decision: WorkflowApprovalDecision.APPROVED,
            approverId: 'user-1',
            weight: 1,
          },
        ]);
        expect(result.isComplete).toBe(true);
        expect(result.status).toBe(WorkflowStepStatus.APPROVED);
      });

      it('should reject step on single REJECTED decision', () => {
        const result = workflowApprovalEngine.evaluateStepApprovals(WorkflowApprovalMode.SINGLE, [
          {
            id: 'app-1',
            decision: WorkflowApprovalDecision.REJECTED,
            approverId: 'user-1',
            weight: 1,
          },
        ]);
        expect(result.isComplete).toBe(true);
        expect(result.status).toBe(WorkflowStepStatus.REJECTED);
      });

      it('should remain in progress if pending', () => {
        const result = workflowApprovalEngine.evaluateStepApprovals(WorkflowApprovalMode.SINGLE, [
          {
            id: 'app-1',
            decision: WorkflowApprovalDecision.PENDING,
            approverId: 'user-1',
            weight: 1,
          },
        ]);
        expect(result.isComplete).toBe(false);
        expect(result.status).toBe(WorkflowStepStatus.IN_PROGRESS);
      });
    });

    describe('evaluateStepApprovals - PARALLEL mode', () => {
      it('should require all approvers to approve in PARALLEL mode', () => {
        const stepInProgress = workflowApprovalEngine.evaluateStepApprovals(WorkflowApprovalMode.PARALLEL, [
          { id: '1', decision: WorkflowApprovalDecision.APPROVED, approverId: 'u1', weight: 1 },
          { id: '2', decision: WorkflowApprovalDecision.PENDING, approverId: 'u2', weight: 1 },
        ]);
        expect(stepInProgress.isComplete).toBe(false);

        const stepCompleted = workflowApprovalEngine.evaluateStepApprovals(WorkflowApprovalMode.PARALLEL, [
          { id: '1', decision: WorkflowApprovalDecision.APPROVED, approverId: 'u1', weight: 1 },
          { id: '2', decision: WorkflowApprovalDecision.APPROVED, approverId: 'u2', weight: 1 },
        ]);
        expect(stepCompleted.isComplete).toBe(true);
        expect(stepCompleted.status).toBe(WorkflowStepStatus.APPROVED);
      });

      it('should reject immediately if any approver rejects in PARALLEL mode', () => {
        const stepRejected = workflowApprovalEngine.evaluateStepApprovals(WorkflowApprovalMode.PARALLEL, [
          { id: '1', decision: WorkflowApprovalDecision.APPROVED, approverId: 'u1', weight: 1 },
          { id: '2', decision: WorkflowApprovalDecision.REJECTED, approverId: 'u2', weight: 1 },
        ]);
        expect(stepRejected.isComplete).toBe(true);
        expect(stepRejected.status).toBe(WorkflowStepStatus.REJECTED);
      });
    });

    describe('evaluateStepApprovals - WEIGHTED mode', () => {
      it('should evaluate weighted threshold', () => {
        const stepNotReached = workflowApprovalEngine.evaluateStepApprovals(
          WorkflowApprovalMode.WEIGHTED,
          [
            { id: '1', decision: WorkflowApprovalDecision.APPROVED, approverId: 'u1', weight: 0.4 },
            { id: '2', decision: WorkflowApprovalDecision.PENDING, approverId: 'u2', weight: 0.6 },
          ],
          { requiredWeight: 0.7 }
        );
        expect(stepNotReached.isComplete).toBe(false);

        const stepReached = workflowApprovalEngine.evaluateStepApprovals(
          WorkflowApprovalMode.WEIGHTED,
          [
            { id: '1', decision: WorkflowApprovalDecision.APPROVED, approverId: 'u1', weight: 0.4 },
            { id: '2', decision: WorkflowApprovalDecision.APPROVED, approverId: 'u2', weight: 0.4 },
          ],
          { requiredWeight: 0.7 }
        );
        expect(stepReached.isComplete).toBe(true);
        expect(stepReached.status).toBe(WorkflowStepStatus.APPROVED);
      });
    });

    describe('evaluateStepApprovals - MAJORITY_VOTE mode', () => {
      it('should approve when strictly more than 50% vote approved', () => {
        const stepMajority = workflowApprovalEngine.evaluateStepApprovals(WorkflowApprovalMode.MAJORITY_VOTE, [
          { id: '1', decision: WorkflowApprovalDecision.APPROVED, approverId: 'u1', weight: 1 },
          { id: '2', decision: WorkflowApprovalDecision.APPROVED, approverId: 'u2', weight: 1 },
          { id: '3', decision: WorkflowApprovalDecision.REJECTED, approverId: 'u3', weight: 1 },
        ]);
        expect(stepMajority.isComplete).toBe(true);
        expect(stepMajority.status).toBe(WorkflowStepStatus.APPROVED);
      });

      it('should reject when majority vote rejected', () => {
        const stepMajorityReject = workflowApprovalEngine.evaluateStepApprovals(WorkflowApprovalMode.MAJORITY_VOTE, [
          { id: '1', decision: WorkflowApprovalDecision.REJECTED, approverId: 'u1', weight: 1 },
          { id: '2', decision: WorkflowApprovalDecision.REJECTED, approverId: 'u2', weight: 1 },
          { id: '3', decision: WorkflowApprovalDecision.APPROVED, approverId: 'u3', weight: 1 },
        ]);
        expect(stepMajorityReject.isComplete).toBe(true);
        expect(stepMajorityReject.status).toBe(WorkflowStepStatus.REJECTED);
      });
    });

    describe('evaluateInstance', () => {
      it('should progress through steps and mark instance completed when last step approved', () => {
        const step1 = {
          stepOrder: 1,
          status: WorkflowStepStatus.APPROVED,
          approvalMode: WorkflowApprovalMode.SINGLE,
          approvals: [{ id: '1', decision: WorkflowApprovalDecision.APPROVED, approverId: 'u1', weight: 1 }],
        };
        const step2: {
          stepOrder: number;
          status: WorkflowStepStatus;
          approvalMode: WorkflowApprovalMode;
          approvals: any[];
        } = {
          stepOrder: 2,
          status: WorkflowStepStatus.PENDING,
          approvalMode: WorkflowApprovalMode.SINGLE,
          approvals: [{ id: '2', decision: WorkflowApprovalDecision.PENDING, approverId: 'u2', weight: 1 }],
        };

        const eval1 = workflowApprovalEngine.evaluateInstance({
          currentStepOrder: 1,
          steps: [step1, step2],
        });
        expect(eval1.isCompleted).toBe(false);
        expect(eval1.nextStepOrder).toBe(2);
        expect(eval1.overallStatus).toBe(WorkflowStatus.PENDING);

        // Once step 2 also approves:
        step2.status = WorkflowStepStatus.APPROVED;
        step2.approvals[0].decision = WorkflowApprovalDecision.APPROVED;
        const eval2 = workflowApprovalEngine.evaluateInstance({
          currentStepOrder: 2,
          steps: [step1, step2],
        });
        expect(eval2.isCompleted).toBe(true);
        expect(eval2.overallStatus).toBe(WorkflowStatus.COMPLETED);
      });

      it('should mark instance rejected immediately if any step is rejected', () => {
        const result = workflowApprovalEngine.evaluateInstance({
          currentStepOrder: 1,
          steps: [
            {
              stepOrder: 1,
              status: WorkflowStepStatus.REJECTED,
              approvalMode: WorkflowApprovalMode.SINGLE,
              approvals: [{ id: '1', decision: WorkflowApprovalDecision.REJECTED, approverId: 'u1', weight: 1 }],
            },
          ],
        });
        expect(result.isRejected).toBe(true);
        expect(result.overallStatus).toBe(WorkflowStatus.REJECTED);
      });
    });
  });

  // 2. WorkflowRoutingEngine
  describe('WorkflowRoutingEngine', () => {
    describe('resolveSalaryApprovalChain', () => {
      it('should route salary < 10 LPA to HR Manager only', () => {
        const chain = workflowRoutingEngine.resolveSalaryApprovalChain(800000); // 8 LPA
        expect(chain).toHaveLength(1);
        expect(chain[0].approverRole).toBe('HR_MANAGER');
      });

      it('should route salary 10 - 25 LPA to HR Manager and Finance Director', () => {
        const chain = workflowRoutingEngine.resolveSalaryApprovalChain(1500000); // 15 LPA
        expect(chain).toHaveLength(2);
        expect(chain[0].approverRole).toBe('HR_MANAGER');
        expect(chain[1].approverRole).toBe('FINANCE_DIRECTOR');
      });

      it('should route salary > 25 LPA to HR Manager, Finance Director, and VP Engineering', () => {
        const chain = workflowRoutingEngine.resolveSalaryApprovalChain(3000000); // 30 LPA
        expect(chain).toHaveLength(3);
        expect(chain[0].approverRole).toBe('HR_MANAGER');
        expect(chain[1].approverRole).toBe('FINANCE_DIRECTOR');
        expect(chain[2].approverRole).toBe('VP_ENGINEERING');
      });
    });

    describe('resolveRoute', () => {
      it('should resolve dynamic route for JOB_OFFER based on salary', () => {
        const routeLow = workflowRoutingEngine.resolveRoute(WorkflowType.JOB_OFFER, {
          organizationId: 'org-1',
          workflowType: WorkflowType.JOB_OFFER,
          salary: 800000,
        });
        expect(routeLow.routeTaken).toBe('TIER_1_STANDARD');
        expect(routeLow.selectedSteps).toHaveLength(1);

        const routeMid = workflowRoutingEngine.resolveRoute(WorkflowType.JOB_OFFER, {
          organizationId: 'org-1',
          workflowType: WorkflowType.JOB_OFFER,
          salary: 1500000,
        });
        expect(routeMid.routeTaken).toBe('TIER_2_FINANCE');
        expect(routeMid.selectedSteps).toHaveLength(2);

        const routeHigh = workflowRoutingEngine.resolveRoute(WorkflowType.JOB_OFFER, {
          organizationId: 'org-1',
          workflowType: WorkflowType.JOB_OFFER,
          salary: 3000000,
        });
        expect(routeHigh.routeTaken).toBe('TIER_3_EXECUTIVE');
        expect(routeHigh.selectedSteps).toHaveLength(3);
      });

      it('should resolve route for LEAVE_REQUEST with extended multi-tier escalation', () => {
        const standardLeave = workflowRoutingEngine.resolveRoute(WorkflowType.LEAVE_REQUEST, {
          organizationId: 'org-1',
          workflowType: WorkflowType.LEAVE_REQUEST,
          amount: 3, // 3 days
        });
        expect(standardLeave.routeTaken).toBe('STANDARD_MANAGER_LEAVE');
        expect(standardLeave.selectedSteps).toHaveLength(1);

        const extendedLeave = workflowRoutingEngine.resolveRoute(WorkflowType.LEAVE_REQUEST, {
          organizationId: 'org-1',
          workflowType: WorkflowType.LEAVE_REQUEST,
          amount: 15, // 15 days
        });
        expect(extendedLeave.routeTaken).toBe('EXTENDED_LEAVE_MULTI_TIER');
        expect(extendedLeave.selectedSteps).toHaveLength(2);
      });
    });
  });

  // 3. WorkflowRuleEngine
  describe('WorkflowRuleEngine', () => {
    it('should evaluate predicate with EQUALS, GREATER_THAN, IN, CONTAINS operators', () => {
      const predEq = { field: 'department', operator: 'EQUALS' as const, value: 'Finance' };
      expect(workflowRuleEngine.evaluatePredicate(predEq, { department: 'Finance' }).pass).toBe(true);
      expect(workflowRuleEngine.evaluatePredicate(predEq, { department: 'Engineering' }).pass).toBe(false);

      const predGt = { field: 'amount', operator: 'GREATER_THAN' as const, value: 50000 };
      expect(workflowRuleEngine.evaluatePredicate(predGt, { amount: 75000 }).pass).toBe(true);
      expect(workflowRuleEngine.evaluatePredicate(predGt, { amount: 25000 }).pass).toBe(false);

      const predIn = { field: 'riskLevel', operator: 'IN' as const, value: ['HIGH', 'CRITICAL'] };
      expect(workflowRuleEngine.evaluatePredicate(predIn, { riskLevel: 'HIGH' }).pass).toBe(true);
      expect(workflowRuleEngine.evaluatePredicate(predIn, { riskLevel: 'LOW' }).pass).toBe(false);

      const predContains = { field: 'designation', operator: 'CONTAINS' as const, value: 'Director' };
      expect(workflowRuleEngine.evaluatePredicate(predContains, { designation: 'Managing Director' }).pass).toBe(true);
    });

    it('should evaluate full rule definition executing THEN or ELSE branch', () => {
      const rule = {
        id: 'rule-1',
        name: 'High Value Expense Rule',
        triggerEvent: 'EXPENSE_SUBMITTED',
        conditions: [
          { field: 'amount', operator: 'GREATER_THAN' as const, value: 100000 },
          { field: 'department', operator: 'EQUALS' as const, value: 'Engineering' },
        ],
        logicalOperator: 'AND' as const,
        thenAction: {
          actionType: 'REQUIRE_ADDITIONAL_APPROVAL' as const,
          payload: { role: 'VP_ENGINEERING' },
        },
        elseAction: {
          actionType: 'AUTO_APPROVE' as const,
        },
      };

      const highMatch = workflowRuleEngine.evaluateRule(rule, { amount: 150000, department: 'Engineering' });
      expect(highMatch.matched).toBe(true);
      expect(highMatch.executedBranch).toBe('THEN');
      expect(highMatch.actionType).toBe('REQUIRE_ADDITIONAL_APPROVAL');

      const lowNoMatch = workflowRuleEngine.evaluateRule(rule, { amount: 20000, department: 'Engineering' });
      expect(lowNoMatch.matched).toBe(false);
      expect(lowNoMatch.executedBranch).toBe('ELSE');
      expect(lowNoMatch.actionType).toBe('AUTO_APPROVE');
    });
  });

  // 4. WorkflowEscalationEngine
  describe('WorkflowEscalationEngine', () => {
    it('should execute 48h -> Manager, 72h -> Director, 96h -> VP escalation ladder', () => {
      const submittedAt = new Date();
      // 40 hours (2400m) -> no escalation
      const ladder40 = workflowEscalationEngine.evaluateEscalation({
        instanceId: 'inst-1',
        stepOrder: 1,
        submittedAt,
        currentPendingDurationMinutes: 40 * 60,
      });
      expect(ladder40).toBeNull();

      // 50 hours (3000m > 48h) -> Manager
      const ladder50 = workflowEscalationEngine.evaluateEscalation({
        instanceId: 'inst-1',
        stepOrder: 1,
        submittedAt,
        currentPendingDurationMinutes: 50 * 60,
      });
      expect(ladder50).not.toBeNull();
      expect(ladder50?.shouldEscalate).toBe(true);
      expect(ladder50?.escalateToRole).toBe('MANAGER');

      // 75 hours (4500m > 72h) -> Director
      const ladder75 = workflowEscalationEngine.evaluateEscalation({
        instanceId: 'inst-1',
        stepOrder: 1,
        submittedAt,
        currentPendingDurationMinutes: 75 * 60,
      });
      expect(ladder75?.shouldEscalate).toBe(true);
      expect(ladder75?.escalateToRole).toBe('DIRECTOR');

      // 100 hours (6000m > 96h) -> VP
      const ladder100 = workflowEscalationEngine.evaluateEscalation({
        instanceId: 'inst-1',
        stepOrder: 1,
        submittedAt,
        currentPendingDurationMinutes: 100 * 60,
      });
      expect(ladder100?.shouldEscalate).toBe(true);
      expect(ladder100?.escalateToRole).toBe('VP');
    });

    it('should calculate pending minutes from reference date', () => {
      const now = new Date();
      const past50m = new Date(now.getTime() - 50 * 60000);
      const pending = workflowEscalationEngine.calculatePendingMinutes(past50m, now);
      expect(pending).toBe(50);
    });

    it('should resolve next role escalation in role hierarchy', () => {
      const res = workflowEscalationEngine.resolveNextRoleEscalation('EMPLOYEE');
      expect(res.escalatedRole).toBe('MANAGER');

      const mgrRes = workflowEscalationEngine.resolveNextRoleEscalation('MANAGER');
      expect(mgrRes.escalatedRole).toBe('DIRECTOR');
    });
  });

  // 5. WorkflowSlaEngine
  describe('WorkflowSlaEngine', () => {
    it('should evaluate SLA status as WITHIN_SLA, WARNING, or BREACHED', () => {
      const now = new Date();
      const createdNow = new Date(now.getTime() - 10 * 60000); // 10 mins ago, SLA is 100 mins
      const statusWithin = workflowSlaEngine.evaluateSla({
        instanceId: 'inst-1',
        submittedAt: createdNow,
        maxDurationMinutes: 100,
        warningThresholdPercent: 80,
        now,
      });
      expect(statusWithin.status).toBe(WorkflowSlaStatus.WITHIN_SLA);
      expect(statusWithin.isBreached).toBe(false);

      // 85 mins elapsed out of 100 (85% > 80% threshold)
      const created85m = new Date(now.getTime() - 85 * 60000);
      const statusWarning = workflowSlaEngine.evaluateSla({
        instanceId: 'inst-1',
        submittedAt: created85m,
        maxDurationMinutes: 100,
        warningThresholdPercent: 80,
        now,
      });
      expect(statusWarning.status).toBe(WorkflowSlaStatus.WARNING);
      expect(statusWarning.isWarning).toBe(true);

      // 105 mins elapsed out of 100
      const created105m = new Date(now.getTime() - 105 * 60000);
      const statusBreached = workflowSlaEngine.evaluateSla({
        instanceId: 'inst-1',
        submittedAt: created105m,
        maxDurationMinutes: 100,
        warningThresholdPercent: 80,
        now,
      });
      expect(statusBreached.status).toBe(WorkflowSlaStatus.BREACHED);
      expect(statusBreached.isBreached).toBe(true);
    });

    it('should compute average and median approval times and SLA compliance', () => {
      const metrics = workflowSlaEngine.calculateMetrics({
        approvalDurationsHours: [10, 20, 30, 40, 50],
        totalWorkflows: 5,
        breachedCount: 1,
      });
      expect(metrics.averageApprovalTimeHours).toBe(30);
      expect(metrics.medianApprovalTimeHours).toBe(30);
      expect(metrics.slaCompliancePercent).toBe(80);
      expect(metrics.compliantCount).toBe(4);
    });
  });

  // 6. WorkflowDelegationEngine
  describe('WorkflowDelegationEngine', () => {
    it('should resolve delegate when delegator is on leave and delegation is active', () => {
      const now = new Date();
      const startDate = new Date(now.getTime() - 86400000); // yesterday
      const endDate = new Date(now.getTime() + 86400000); // tomorrow

      const activeDelegations = [
        {
          id: 'del-1',
          delegatorId: 'manager-1',
          delegateId: 'acting-manager-2',
          workflowType: WorkflowType.LEAVE_REQUEST,
          startDate,
          endDate,
          status: 'ACTIVE' as any,
        },
      ];

      const resolution = workflowDelegationEngine.resolveEffectiveApprover(
        'manager-1',
        WorkflowType.LEAVE_REQUEST,
        activeDelegations as any,
        now
      );

      expect(resolution.isDelegated).toBe(true);
      expect(resolution.effectiveApproverId).toBe('acting-manager-2');
      expect(resolution.originalApproverId).toBe('manager-1');
    });

    it('should return original approver if no active delegation matches workflow type', () => {
      const now = new Date();
      const activeDelegations = [
        {
          id: 'del-1',
          delegatorId: 'manager-1',
          delegateId: 'acting-manager-2',
          workflowType: WorkflowType.JOB_OFFER,
          startDate: new Date(now.getTime() - 86400000),
          endDate: new Date(now.getTime() + 86400000),
          status: 'ACTIVE' as any,
        },
      ];

      const resolution = workflowDelegationEngine.resolveEffectiveApprover(
        'manager-1',
        WorkflowType.LEAVE_REQUEST,
        activeDelegations as any,
        now
      );

      expect(resolution.isDelegated).toBe(false);
      expect(resolution.effectiveApproverId).toBe('manager-1');
    });

    it('should validate delegation dates and reject end date before start date', () => {
      const invalid = workflowDelegationEngine.validateDelegationDates('2026-10-30', '2026-10-20');
      expect(invalid.isValid).toBe(false);

      const valid = workflowDelegationEngine.validateDelegationDates('2026-10-20', '2026-10-30');
      expect(valid.isValid).toBe(true);
    });
  });

  // 7. WorkflowAnalyticsEngine
  describe('WorkflowAnalyticsEngine', () => {
    it('should aggregate executive dashboard metrics', () => {
      const now = new Date();
      const instances = [
        {
          id: 'inst-1',
          workflowNumber: 'WF-1',
          workflowType: WorkflowType.LEAVE_REQUEST,
          status: WorkflowStatus.APPROVED,
          slaStatus: WorkflowSlaStatus.WITHIN_SLA,
          department: 'Engineering',
          submittedAt: new Date(now.getTime() - 3600000),
          completedAt: now,
          escalationCount: 0,
        },
        {
          id: 'inst-2',
          workflowNumber: 'WF-2',
          workflowType: WorkflowType.PAYROLL_EXCEPTION,
          status: WorkflowStatus.REJECTED,
          slaStatus: WorkflowSlaStatus.WITHIN_SLA,
          department: 'Finance',
          submittedAt: new Date(now.getTime() - 7200000),
          completedAt: now,
          escalationCount: 0,
        },
        {
          id: 'inst-3',
          workflowNumber: 'WF-3',
          workflowType: WorkflowType.JOB_OFFER,
          status: WorkflowStatus.ESCALATED,
          slaStatus: WorkflowSlaStatus.BREACHED,
          department: 'HR',
          submittedAt: new Date(now.getTime() - 15000000),
          completedAt: null,
          escalationCount: 2,
        },
      ];

      const metrics = workflowAnalyticsEngine.computeDashboardMetrics(instances as any, now);
      expect(metrics.totalWorkflows).toBe(3);
      expect(metrics.completedWorkflows).toBe(1);
      expect(metrics.rejectedWorkflows).toBe(1);
      expect(metrics.escalatedWorkflows).toBe(1);
      expect(metrics.departmentApprovalSpeed.length).toBeGreaterThan(0);
    });
  });

  // 8. WorkflowNotificationEngine
  describe('WorkflowNotificationEngine', () => {
    it('should generate well-structured approval, escalation, and SLA notifications', () => {
      const appr = workflowNotificationEngine.createApprovalNotification({
        instanceId: 'inst-1',
        workflowNumber: 'WF-1001',
        workflowType: WorkflowType.LEAVE_REQUEST,
        recipientId: 'u-1',
        stepName: 'Manager Approval',
      });
      expect(appr.title).toContain('Approval Required');
      expect(appr.message).toContain('WF-1001');

      const esc = workflowNotificationEngine.createEscalationNotification({
        instanceId: 'inst-1',
        workflowNumber: 'WF-1001',
        workflowType: WorkflowType.LEAVE_REQUEST,
        recipientId: 'u-vp',
        escalateToRole: 'VP',
        reason: 'SLA exceeded 96 hours',
        pendingHours: 96,
      });
      expect(esc.notificationType).toBe(WorkflowNotificationType.ESCALATION);
      expect(esc.title).toContain('ESCALATION');
      expect(esc.message).toContain('VP');

      const sla = workflowNotificationEngine.createSlaBreachNotification({
        instanceId: 'inst-1',
        workflowNumber: 'WF-1001',
        workflowType: WorkflowType.LEAVE_REQUEST,
        recipientId: 'u-mgr',
        maxDurationHours: 24,
        elapsedHours: 28,
      });
      expect(sla.notificationType).toBe(WorkflowNotificationType.SLA_BREACH);
      expect(sla.title).toContain('SLA BREACH');
      expect(sla.message).toContain('24h');

      const reminder = workflowNotificationEngine.createReminderNotification({
        instanceId: 'inst-1',
        workflowNumber: 'WF-1001',
        workflowType: WorkflowType.LEAVE_REQUEST,
        recipientId: 'u-mgr',
        stepName: 'Manager Approval',
        dueHoursLeft: 4,
      });
      expect(reminder.notificationType).toBe(WorkflowNotificationType.REMINDER);
      expect(reminder.message).toContain('4h');
    });
  });

  // 9. Comprehensive Engine Coverage Expansion
  describe('Comprehensive Engine Edge Cases', () => {
    it('WorkflowApprovalEngine: should handle SEQUENTIAL mode and empty approvals', () => {
      const emptyRes = workflowApprovalEngine.evaluateStepApprovals(WorkflowApprovalMode.SINGLE, []);
      expect(emptyRes.isComplete).toBe(true);
      expect(emptyRes.status).toBe(WorkflowStepStatus.APPROVED);

      const seqReject = workflowApprovalEngine.evaluateStepApprovals(WorkflowApprovalMode.SEQUENTIAL, [
        { id: '1', decision: WorkflowApprovalDecision.REJECTED, approverId: 'u1' },
      ]);
      expect(seqReject.isComplete).toBe(true);
      expect(seqReject.status).toBe(WorkflowStepStatus.REJECTED);

      const seqApprove = workflowApprovalEngine.evaluateStepApprovals(WorkflowApprovalMode.SEQUENTIAL, [
        { id: '1', decision: WorkflowApprovalDecision.APPROVED, approverId: 'u1' },
        { id: '2', decision: WorkflowApprovalDecision.APPROVED, approverId: 'u2' },
      ]);
      expect(seqApprove.isComplete).toBe(true);
      expect(seqApprove.status).toBe(WorkflowStepStatus.APPROVED);

      const seqProgress = workflowApprovalEngine.evaluateStepApprovals(WorkflowApprovalMode.SEQUENTIAL, [
        { id: '1', decision: WorkflowApprovalDecision.APPROVED, approverId: 'u1' },
        { id: '2', decision: WorkflowApprovalDecision.PENDING, approverId: 'u2' },
      ]);
      expect(seqProgress.isComplete).toBe(false);

      const emptyInst = workflowApprovalEngine.evaluateInstance({ currentStepOrder: 0, steps: [] });
      expect(emptyInst.overallStatus).toBe(WorkflowStatus.COMPLETED);

      const escInst = workflowApprovalEngine.evaluateInstance({
        currentStepOrder: 1,
        steps: [
          {
            stepOrder: 1,
            status: WorkflowStepStatus.ESCALATED,
            approvalMode: WorkflowApprovalMode.SINGLE,
            approvals: [],
          },
        ],
      });
      expect(escInst.isEscalated).toBe(true);
      expect(escInst.overallStatus).toBe(WorkflowStatus.ESCALATED);
    });

    it('WorkflowRoutingEngine: should resolve routes for reimbursement, documents, and template overrides', () => {
      const stdReimb = workflowRoutingEngine.resolveRoute(WorkflowType.REIMBURSEMENT_APPROVAL, {
        organizationId: 'org-1',
        workflowType: WorkflowType.REIMBURSEMENT_APPROVAL,
        amount: 50000,
      });
      expect(stdReimb.routeTaken).toBe('STANDARD_EXPENSE_CHAIN');
      expect(stdReimb.selectedSteps).toHaveLength(2);

      const highReimb = workflowRoutingEngine.resolveRoute(WorkflowType.REIMBURSEMENT_APPROVAL, {
        organizationId: 'org-1',
        workflowType: WorkflowType.REIMBURSEMENT_APPROVAL,
        amount: 250000,
      });
      expect(highReimb.routeTaken).toBe('HIGH_VALUE_FINANCE_CHAIN');
      expect(highReimb.selectedSteps).toHaveLength(3);

      const confidentialDoc = workflowRoutingEngine.resolveRoute(WorkflowType.DOCUMENT_APPROVAL, {
        organizationId: 'org-1',
        workflowType: WorkflowType.DOCUMENT_APPROVAL,
        documentClassification: 'CONFIDENTIAL',
      });
      expect(confidentialDoc.selectedSteps).toHaveLength(2);

      const customRoute = workflowRoutingEngine.resolveRoute(WorkflowType.CUSTOM, {
        organizationId: 'org-1',
        workflowType: WorkflowType.CUSTOM,
      });
      expect(customRoute.selectedSteps).toHaveLength(1);

      // Custom template step with condition
      const templateStep = {
        stepOrder: 1,
        name: 'Finance Check',
        stepType: WorkflowStepType.APPROVAL,
        approvalMode: WorkflowApprovalMode.SINGLE,
        requiredApprovals: 1,
        weight: 1,
        conditions: [{ field: 'amount', operator: 'GREATER_THAN', value: '1000' }],
      };
      const filtered = workflowRoutingEngine.resolveRoute(
        WorkflowType.CUSTOM,
        { organizationId: 'org-1', workflowType: WorkflowType.CUSTOM, amount: 500 },
        [templateStep]
      );
      expect(filtered.selectedSteps).toHaveLength(0);
    });

    it('WorkflowRuleEngine: should evaluate all 13 comparison operators', () => {
      const ctx = {
        amount: 5000,
        department: 'Engineering',
        role: 'Tech Lead',
        tags: ['IT', 'Dev'],
        emptyField: null,
      };

      expect(workflowRuleEngine.evaluatePredicate({ field: 'amount', operator: 'NOT_EQUALS', value: 1000 }, ctx).pass).toBe(true);
      expect(workflowRuleEngine.evaluatePredicate({ field: 'amount', operator: 'GREATER_THAN_OR_EQUAL', value: 5000 }, ctx).pass).toBe(true);
      expect(workflowRuleEngine.evaluatePredicate({ field: 'amount', operator: 'LESS_THAN', value: 10000 }, ctx).pass).toBe(true);
      expect(workflowRuleEngine.evaluatePredicate({ field: 'amount', operator: 'LESS_THAN_OR_EQUAL', value: 5000 }, ctx).pass).toBe(true);
      expect(workflowRuleEngine.evaluatePredicate({ field: 'department', operator: 'NOT_IN', value: ['HR', 'Legal'] }, ctx).pass).toBe(true);
      expect(workflowRuleEngine.evaluatePredicate({ field: 'role', operator: 'STARTS_WITH', value: 'Tech' }, ctx).pass).toBe(true);
      expect(workflowRuleEngine.evaluatePredicate({ field: 'role', operator: 'ENDS_WITH', value: 'Lead' }, ctx).pass).toBe(true);
      expect(workflowRuleEngine.evaluatePredicate({ field: 'department', operator: 'EXISTS', value: '' }, ctx).pass).toBe(true);
      expect(workflowRuleEngine.evaluatePredicate({ field: 'emptyField', operator: 'EXISTS', value: '' }, ctx).pass).toBe(false);
      expect(workflowRuleEngine.evaluatePredicate({ field: 'amount', operator: 'BETWEEN', value: [1000, 10000] }, ctx).pass).toBe(true);
      expect(workflowRuleEngine.evaluatePredicate({ field: 'amount', operator: 'BETWEEN', value: [6000, 10000] }, ctx).pass).toBe(false);
    });

    it('WorkflowEscalationEngine: should resolve escalation roles and check policy filters', () => {
      expect(workflowEscalationEngine.resolveNextRoleEscalation('DIRECTOR').escalatedRole).toBe('VP');
      expect(workflowEscalationEngine.resolveNextRoleEscalation('VP').escalatedRole).toBe('CHIEF_EXECUTIVE_OFFICER');

      // Already triggered policy should not re-trigger
      const filtered = workflowEscalationEngine.evaluateEscalation(
        {
          instanceId: 'inst-1',
          stepOrder: 1,
          submittedAt: new Date(),
          currentPendingDurationMinutes: 50 * 60,
        },
        undefined,
        [48 * 60] // 48h already triggered
      );
      expect(filtered).toBeNull();
    });

    it('WorkflowSlaEngine & DelegationEngine: should calculate default SLAs and expiration', () => {
      expect(workflowSlaEngine.getDefaultSlaMinutes(WorkflowType.LEAVE_REQUEST)).toBe(1440);
      expect(workflowSlaEngine.getDefaultSlaMinutes(WorkflowType.JOB_OFFER)).toBe(2880);

      const zeroMetrics = workflowSlaEngine.calculateMetrics({
        approvalDurationsHours: [],
        totalWorkflows: 0,
        breachedCount: 0,
      });
      expect(zeroMetrics.totalWorkflows).toBe(0);

      const now = new Date();
      const pastDelegation = {
        id: 'del-past',
        organizationId: 'org-1',
        delegatorId: 'u1',
        delegateId: 'u2',
        startDate: new Date(now.getTime() - 200000),
        endDate: new Date(now.getTime() - 100000),
        status: 'ACTIVE' as any,
      };
      expect(workflowDelegationEngine.isExpired(pastDelegation, now)).toBe(true);
    });

    it('WorkflowAnalyticsEngine: should handle zero workflows gracefully', () => {
      const emptyAnalytics = workflowAnalyticsEngine.computeDashboardMetrics([]);
      expect(emptyAnalytics.totalWorkflows).toBe(0);
      expect(emptyAnalytics.slaCompliancePercent).toBe(100);
      expect(emptyAnalytics.approvalBottlenecks).toHaveLength(0);
    });
  });
});
