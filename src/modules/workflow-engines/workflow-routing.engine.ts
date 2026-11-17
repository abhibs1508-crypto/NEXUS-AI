import {
  WorkflowApprovalMode,
  WorkflowStepType,
  WorkflowType,
} from '@prisma/client';

export interface WorkflowRoutingContext {
  organizationId: string;
  workflowType: WorkflowType;
  amount?: number;
  salary?: number;
  department?: string;
  departmentId?: string;
  designation?: string;
  designationId?: string;
  location?: string;
  employmentType?: string;
  riskLevel?: string;
  documentClassification?: string;
  performanceRating?: number;
  requesterId?: string;
  metadata?: Record<string, unknown>;
}

export interface GeneratedRouteStep {
  stepOrder: number;
  name: string;
  description?: string;
  stepType: WorkflowStepType;
  approvalMode: WorkflowApprovalMode;
  approverRole?: string;
  approverUserId?: string;
  requiredApprovals: number;
  weight: number;
  timeoutHours?: number;
  conditions?: Array<{
    field: string;
    operator: string;
    value: string;
  }>;
}

export interface RoutingEvaluationResult {
  routeTaken: string;
  selectedSteps: GeneratedRouteStep[];
  routingReason: string;
  metadata?: Record<string, unknown>;
}

export class WorkflowRoutingEngine {
  /**
   * Evaluates standard salary / compensation tiers and generates conditional approval chains
   */
  public resolveSalaryApprovalChain(salary: number, _context?: WorkflowRoutingContext): GeneratedRouteStep[] {
    const steps: GeneratedRouteStep[] = [];
    let order = 1;

    // Step 1: Always HR Manager
    steps.push({
      stepOrder: order++,
      name: 'HR Manager Review',
      description: 'Initial HR compliance and budget verification',
      stepType: WorkflowStepType.APPROVAL,
      approvalMode: WorkflowApprovalMode.SINGLE,
      approverRole: 'HR_MANAGER',
      requiredApprovals: 1,
      weight: 1.0,
      timeoutHours: 48,
    });

    // Step 2: Finance Director if salary >= 1,000,000 (10 LPA)
    if (salary >= 1000000) {
      steps.push({
        stepOrder: order++,
        name: 'Finance Director Approval',
        description: 'Financial allocation and executive compensation governance',
        stepType: WorkflowStepType.APPROVAL,
        approvalMode: WorkflowApprovalMode.SINGLE,
        approverRole: 'FINANCE_DIRECTOR',
        requiredApprovals: 1,
        weight: 1.5,
        timeoutHours: 48,
      });
    }

    // Step 3: VP / Executive if salary > 2,500,000 (25 LPA)
    if (salary > 2500000) {
      steps.push({
        stepOrder: order++,
        name: 'VP / Executive Approval',
        description: 'Senior leadership authorization for high-bracket compensation',
        stepType: WorkflowStepType.APPROVAL,
        approvalMode: WorkflowApprovalMode.SINGLE,
        approverRole: 'VP_ENGINEERING',
        requiredApprovals: 1,
        weight: 2.0,
        timeoutHours: 72,
      });
    }

    return steps;
  }

  /**
   * Resolves dynamic routing steps based on context data and workflow type
   */
  public resolveRoute(
    workflowType: WorkflowType,
    context: WorkflowRoutingContext,
    templateSteps?: GeneratedRouteStep[]
  ): RoutingEvaluationResult {
    // If custom template steps provided, filter them based on conditions
    if (templateSteps && templateSteps.length > 0) {
      const activeSteps = templateSteps.filter((step) =>
        this.isStepApplicable(step, context)
      );

      // Re-order active steps sequentially
      const reindexed = activeSteps.map((s, idx) => ({
        ...s,
        stepOrder: idx + 1,
      }));

      return {
        routeTaken: `TEMPLATE_MATCH_${workflowType}`,
        selectedSteps: reindexed,
        routingReason: `Resolved ${reindexed.length} applicable step(s) from template definition`,
      };
    }

    // Default dynamic route synthesis by workflow type
    switch (workflowType) {
      case WorkflowType.JOB_OFFER:
      case WorkflowType.SALARY_REVISION:
      case WorkflowType.PAYROLL_EXCEPTION: {
        const amount = context.amount ?? context.salary ?? 0;
        const steps = this.resolveSalaryApprovalChain(amount, context);
        return {
          routeTaken: amount > 2500000 ? 'TIER_3_EXECUTIVE' : amount >= 1000000 ? 'TIER_2_FINANCE' : 'TIER_1_STANDARD',
          selectedSteps: steps,
          routingReason: `Evaluated salary tier for amount ${amount}`,
        };
      }

      case WorkflowType.LEAVE_REQUEST: {
        const steps: GeneratedRouteStep[] = [
          {
            stepOrder: 1,
            name: 'Direct Manager Approval',
            description: 'Reporting manager schedule and capacity assessment',
            stepType: WorkflowStepType.APPROVAL,
            approvalMode: WorkflowApprovalMode.SINGLE,
            approverRole: 'REPORTING_MANAGER',
            requiredApprovals: 1,
            weight: 1.0,
            timeoutHours: 24,
          },
        ];

        // If leave duration > 10 days or high risk, add HR Head
        const duration = Number(context.metadata?.totalDays || context.amount || 1);
        if (duration > 10) {
          steps.push({
            stepOrder: 2,
            name: 'HR Department Head Review',
            description: 'Extended leave governance and coverage planning',
            stepType: WorkflowStepType.APPROVAL,
            approvalMode: WorkflowApprovalMode.SINGLE,
            approverRole: 'HR_MANAGER',
            requiredApprovals: 1,
            weight: 1.0,
            timeoutHours: 48,
          });
        }

        return {
          routeTaken: duration > 10 ? 'EXTENDED_LEAVE_MULTI_TIER' : 'STANDARD_MANAGER_LEAVE',
          selectedSteps: steps,
          routingReason: `Leave duration: ${duration} days`,
        };
      }

      case WorkflowType.REIMBURSEMENT_APPROVAL:
      case WorkflowType.LOAN_APPROVAL: {
        const amount = context.amount ?? 0;
        const steps: GeneratedRouteStep[] = [
          {
            stepOrder: 1,
            name: 'Manager Initial Sign-off',
            description: 'Direct supervisor verification of expense or loan request',
            stepType: WorkflowStepType.APPROVAL,
            approvalMode: WorkflowApprovalMode.SINGLE,
            approverRole: 'REPORTING_MANAGER',
            requiredApprovals: 1,
            weight: 1.0,
            timeoutHours: 48,
          },
          {
            stepOrder: 2,
            name: 'Finance & Accounts Verification',
            description: 'Financial ledger verification and fund disbursement check',
            stepType: WorkflowStepType.APPROVAL,
            approvalMode: WorkflowApprovalMode.SINGLE,
            approverRole: 'FINANCE_MANAGER',
            requiredApprovals: 1,
            weight: 1.0,
            timeoutHours: 48,
          },
        ];

        if (amount > 100000) {
          steps.push({
            stepOrder: 3,
            name: 'Chief Financial Officer Approval',
            description: 'Executive authorization for major capital expenditure or advance',
            stepType: WorkflowStepType.APPROVAL,
            approvalMode: WorkflowApprovalMode.SINGLE,
            approverRole: 'FINANCE_DIRECTOR',
            requiredApprovals: 1,
            weight: 2.0,
            timeoutHours: 72,
          });
        }

        return {
          routeTaken: amount > 100000 ? 'HIGH_VALUE_FINANCE_CHAIN' : 'STANDARD_EXPENSE_CHAIN',
          selectedSteps: steps,
          routingReason: `Expenditure amount: ${amount}`,
        };
      }

      case WorkflowType.DOCUMENT_APPROVAL:
      case WorkflowType.POLICY_APPROVAL:
      case WorkflowType.CONTRACT_APPROVAL: {
        const classification = context.documentClassification || 'INTERNAL';
        const steps: GeneratedRouteStep[] = [
          {
            stepOrder: 1,
            name: 'Department Reviewer',
            description: 'Operational content verification',
            stepType: WorkflowStepType.APPROVAL,
            approvalMode: WorkflowApprovalMode.SINGLE,
            approverRole: 'DEPARTMENT_HEAD',
            requiredApprovals: 1,
            weight: 1.0,
            timeoutHours: 48,
          },
        ];

        if (classification === 'RESTRICTED' || classification === 'CONFIDENTIAL' || workflowType === WorkflowType.CONTRACT_APPROVAL) {
          steps.push({
            stepOrder: 2,
            name: 'Legal & Compliance Officer',
            description: 'Legal terms and regulatory risk verification',
            stepType: WorkflowStepType.APPROVAL,
            approvalMode: WorkflowApprovalMode.SINGLE,
            approverRole: 'LEGAL_COUNSEL',
            requiredApprovals: 1,
            weight: 1.5,
            timeoutHours: 72,
          });
        }

        return {
          routeTaken: classification === 'RESTRICTED' ? 'RESTRICTED_COMPLIANCE_CHAIN' : 'STANDARD_DOCUMENT_CHAIN',
          selectedSteps: steps,
          routingReason: `Document classification: ${classification}`,
        };
      }

      default: {
        const defaultSteps: GeneratedRouteStep[] = [
          {
            stepOrder: 1,
            name: `${workflowType} Review`,
            description: 'Standard single-tier operational approval',
            stepType: WorkflowStepType.APPROVAL,
            approvalMode: WorkflowApprovalMode.SINGLE,
            approverRole: 'ADMIN',
            requiredApprovals: 1,
            weight: 1.0,
            timeoutHours: 48,
          },
        ];
        return {
          routeTaken: 'DEFAULT_STANDARD_ROUTE',
          selectedSteps: defaultSteps,
          routingReason: `Default route for ${workflowType}`,
        };
      }
    }
  }

  /**
   * Determine whether a step is applicable based on its conditions and context
   */
  public isStepApplicable(step: GeneratedRouteStep, context: WorkflowRoutingContext): boolean {
    if (!step.conditions || step.conditions.length === 0) {
      return true;
    }

    // All conditions must pass (AND)
    return step.conditions.every((c) => this.evaluateCondition(c, context));
  }

  private evaluateCondition(
    condition: { field: string; operator: string; value: string },
    context: WorkflowRoutingContext
  ): boolean {
    const rawVal = this.extractFieldValue(condition.field, context);
    const targetVal = condition.value;

    switch (condition.operator.toUpperCase()) {
      case 'EQUALS':
      case '==':
      case '=':
        return String(rawVal).toLowerCase() === String(targetVal).toLowerCase();

      case 'NOT_EQUALS':
      case '!=':
        return String(rawVal).toLowerCase() !== String(targetVal).toLowerCase();

      case 'GREATER_THAN':
      case '>':
        return Number(rawVal) > Number(targetVal);

      case 'GREATER_THAN_OR_EQUAL':
      case '>=':
        return Number(rawVal) >= Number(targetVal);

      case 'LESS_THAN':
      case '<':
        return Number(rawVal) < Number(targetVal);

      case 'LESS_THAN_OR_EQUAL':
      case '<=':
        return Number(rawVal) <= Number(targetVal);

      case 'CONTAINS':
        return String(rawVal).toLowerCase().includes(String(targetVal).toLowerCase());

      case 'IN': {
        const items = targetVal.split(',').map((s) => s.trim().toLowerCase());
        return items.includes(String(rawVal).toLowerCase());
      }

      case 'NOT_IN': {
        const items = targetVal.split(',').map((s) => s.trim().toLowerCase());
        return !items.includes(String(rawVal).toLowerCase());
      }

      default:
        return true;
    }
  }

  private extractFieldValue(field: string, context: WorkflowRoutingContext): unknown {
    const key = field.toLowerCase();
    if (key === 'amount') return context.amount ?? context.salary;
    if (key === 'salary') return context.salary ?? context.amount;
    if (key === 'department') return context.department ?? context.departmentId;
    if (key === 'designation') return context.designation ?? context.designationId;
    if (key === 'location') return context.location;
    if (key === 'employmenttype') return context.employmentType;
    if (key === 'risklevel') return context.riskLevel;
    if (key === 'documentclassification') return context.documentClassification;
    if (key === 'performancerating') return context.performanceRating;
    return context.metadata ? (context.metadata as Record<string, unknown>)[field] : undefined;
  }
}

export const workflowRoutingEngine = new WorkflowRoutingEngine();
