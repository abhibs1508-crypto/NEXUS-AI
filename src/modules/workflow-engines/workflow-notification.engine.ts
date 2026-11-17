import { WorkflowNotificationType, WorkflowType } from '@prisma/client';

export interface WorkflowNotificationPayload {
  instanceId: string;
  workflowNumber: string;
  workflowType: WorkflowType;
  recipientId: string;
  notificationType: WorkflowNotificationType;
  title: string;
  message: string;
  metadata?: Record<string, unknown>;
}

export class WorkflowNotificationEngine {
  /**
   * Build notification payload for approval request
   */
  public createApprovalNotification(params: {
    instanceId: string;
    workflowNumber: string;
    workflowType: WorkflowType;
    recipientId: string;
    requesterName?: string;
    stepName?: string;
    amount?: number;
  }): WorkflowNotificationPayload {
    const details = params.amount ? ` with amount $${params.amount.toLocaleString()}` : '';
    return {
      instanceId: params.instanceId,
      workflowNumber: params.workflowNumber,
      workflowType: params.workflowType,
      recipientId: params.recipientId,
      notificationType: WorkflowNotificationType.APPROVAL_REQUEST,
      title: `Approval Required: ${params.workflowType} (${params.workflowNumber})`,
      message: `You have a pending approval step '${params.stepName || 'Review'}' for ${params.workflowType} ${params.workflowNumber}${details}. Please review and act promptly.`,
      metadata: {
        stepName: params.stepName,
        requesterName: params.requesterName,
        amount: params.amount,
      },
    };
  }

  /**
   * Build notification payload for escalation event
   */
  public createEscalationNotification(params: {
    instanceId: string;
    workflowNumber: string;
    workflowType: WorkflowType;
    recipientId: string;
    escalateToRole: string;
    reason: string;
    pendingHours: number;
  }): WorkflowNotificationPayload {
    return {
      instanceId: params.instanceId,
      workflowNumber: params.workflowNumber,
      workflowType: params.workflowType,
      recipientId: params.recipientId,
      notificationType: WorkflowNotificationType.ESCALATION,
      title: `ESCALATION: ${params.workflowType} (${params.workflowNumber}) Overdue`,
      message: `Workflow ${params.workflowNumber} has been escalated to ${params.escalateToRole}. Pending duration: ${params.pendingHours}h. Reason: ${params.reason}`,
      metadata: {
        escalateToRole: params.escalateToRole,
        pendingHours: params.pendingHours,
        reason: params.reason,
      },
    };
  }

  /**
   * Build notification payload for SLA breach
   */
  public createSlaBreachNotification(params: {
    instanceId: string;
    workflowNumber: string;
    workflowType: WorkflowType;
    recipientId: string;
    maxDurationHours: number;
    elapsedHours: number;
  }): WorkflowNotificationPayload {
    return {
      instanceId: params.instanceId,
      workflowNumber: params.workflowNumber,
      workflowType: params.workflowType,
      recipientId: params.recipientId,
      notificationType: WorkflowNotificationType.SLA_BREACH,
      title: `SLA BREACH ALERT: ${params.workflowType} (${params.workflowNumber})`,
      message: `Workflow ${params.workflowNumber} has exceeded its SLA target of ${params.maxDurationHours}h (elapsed: ${params.elapsedHours}h). Immediate intervention required.`,
      metadata: {
        maxDurationHours: params.maxDurationHours,
        elapsedHours: params.elapsedHours,
      },
    };
  }

  /**
   * Build reminder notification
   */
  public createReminderNotification(params: {
    instanceId: string;
    workflowNumber: string;
    workflowType: WorkflowType;
    recipientId: string;
    stepName: string;
    dueHoursLeft: number;
  }): WorkflowNotificationPayload {
    return {
      instanceId: params.instanceId,
      workflowNumber: params.workflowNumber,
      workflowType: params.workflowType,
      recipientId: params.recipientId,
      notificationType: WorkflowNotificationType.REMINDER,
      title: `Reminder: Action Required on ${params.workflowNumber}`,
      message: `This is a reminder to review ${params.workflowNumber} ('${params.stepName}'). Time remaining before SLA breach: ${params.dueHoursLeft}h.`,
      metadata: {
        stepName: params.stepName,
        dueHoursLeft: params.dueHoursLeft,
      },
    };
  }

  /**
   * Format Email body and subject
   */
  public formatEmailContent(payload: WorkflowNotificationPayload): {
    subject: string;
    htmlBody: string;
    plainText: string;
  } {
    const subject = `[NEXUS AI] ${payload.title}`;
    const plainText = `${payload.title}\n\n${payload.message}\n\nWorkflow ID: ${payload.instanceId}\nWorkflow Number: ${payload.workflowNumber}\nType: ${payload.workflowType}\n\nAccess your NEXUS AI portal to take action.`;
    const htmlBody = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
        <h2 style="color: #1a73e8; margin-top: 0;">${payload.title}</h2>
        <p style="font-size: 15px; line-height: 1.5; color: #333;">${payload.message}</p>
        <div style="background-color: #f8f9fa; padding: 12px 16px; border-radius: 6px; margin: 20px 0;">
          <p style="margin: 4px 0;"><strong>Workflow:</strong> ${payload.workflowNumber}</p>
          <p style="margin: 4px 0;"><strong>Type:</strong> ${payload.workflowType}</p>
          <p style="margin: 4px 0;"><strong>Notification Type:</strong> ${payload.notificationType}</p>
        </div>
        <p style="font-size: 13px; color: #777;">This is an automated notification generated by NEXUS AI Enterprise Workflow Engine.</p>
      </div>
    `.trim();

    return { subject, htmlBody, plainText };
  }
}

export const workflowNotificationEngine = new WorkflowNotificationEngine();
