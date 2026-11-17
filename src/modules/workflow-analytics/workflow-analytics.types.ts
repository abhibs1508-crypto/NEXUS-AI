import { WorkflowAnalyticsSnapshot } from '@prisma/client';
import { ExecutiveDashboardMetrics } from '../workflow-engines';

export interface WorkflowAnalyticsFilterQuery {
  startDate?: string;
  endDate?: string;
}

export type { ExecutiveDashboardMetrics, WorkflowAnalyticsSnapshot };
