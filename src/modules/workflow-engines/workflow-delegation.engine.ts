import { WorkflowDelegationStatus, WorkflowType } from '@prisma/client';

export interface ActiveDelegationRecord {
  id: string;
  organizationId: string;
  delegatorId: string;
  delegateId: string;
  workflowType?: WorkflowType | null;
  startDate: Date;
  endDate: Date;
  status: WorkflowDelegationStatus;
  reason?: string | null;
}

export interface DelegationResolutionResult {
  isDelegated: boolean;
  effectiveApproverId: string;
  originalApproverId: string;
  delegationRecord?: ActiveDelegationRecord;
  delegationReason?: string;
}

export class WorkflowDelegationEngine {
  /**
   * Determine effective approver considering active delegation rules
   */
  public resolveEffectiveApprover(
    assignedApproverId: string,
    workflowType: WorkflowType,
    activeDelegations: ActiveDelegationRecord[],
    currentDate: Date = new Date()
  ): DelegationResolutionResult {
    const matching = activeDelegations.find((d) => {
      if (d.delegatorId !== assignedApproverId) return false;
      if (d.status !== WorkflowDelegationStatus.ACTIVE) return false;

      // Check dates
      const start = new Date(d.startDate);
      const end = new Date(d.endDate);
      if (currentDate < start || currentDate > end) return false;

      // Check workflow type: if null, applies to ALL types; otherwise must match
      if (d.workflowType && d.workflowType !== workflowType) return false;

      return true;
    });

    if (matching) {
      return {
        isDelegated: true,
        effectiveApproverId: matching.delegateId,
        originalApproverId: assignedApproverId,
        delegationRecord: matching,
        delegationReason: matching.reason || 'Active approver delegation during absence',
      };
    }

    return {
      isDelegated: false,
      effectiveApproverId: assignedApproverId,
      originalApproverId: assignedApproverId,
    };
  }

  /**
   * Validate new delegation parameters
   */
  public validateDelegationDates(
    startDate: Date | string,
    endDate: Date | string,
    _now: Date = new Date()
  ): { isValid: boolean; error?: string } {
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return { isValid: false, error: 'Invalid start or end date format' };
    }

    if (end.getTime() <= start.getTime()) {
      return { isValid: false, error: 'Delegation end date must be after start date' };
    }

    return { isValid: true };
  }

  /**
   * Evaluates if an existing delegation should be marked EXPIRED
   */
  public isExpired(delegation: ActiveDelegationRecord, now: Date = new Date()): boolean {
    return (
      delegation.status === WorkflowDelegationStatus.ACTIVE &&
      new Date(delegation.endDate).getTime() < now.getTime()
    );
  }
}

export const workflowDelegationEngine = new WorkflowDelegationEngine();
