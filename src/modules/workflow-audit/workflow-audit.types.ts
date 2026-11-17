import { WorkflowAuditEvent, WorkflowAuditEventType } from '@prisma/client';

export interface WorkflowAuditFilterQuery {
  page?: number;
  limit?: number;
  instanceId?: string;
  eventType?: WorkflowAuditEventType;
  actorId?: string;
}

export type { WorkflowAuditEvent };
