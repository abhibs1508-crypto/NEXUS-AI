import { Prisma, WorkflowAnalyticsSnapshot } from '@prisma/client';
import { prisma } from '../../config/database';
import { ExecutiveDashboardMetrics } from '../workflow-engines';

export class WorkflowAnalyticsRepository {
  public async getSnapshots(
    organizationId: string,
    limit: number = 30
  ): Promise<WorkflowAnalyticsSnapshot[]> {
    return prisma.workflowAnalyticsSnapshot.findMany({
      where: { organizationId },
      orderBy: { snapshotDate: 'desc' },
      take: limit,
    });
  }

  public async upsertSnapshot(
    organizationId: string,
    snapshotDate: Date,
    metrics: ExecutiveDashboardMetrics
  ): Promise<WorkflowAnalyticsSnapshot> {
    const data = {
      totalWorkflows: metrics.totalWorkflows,
      completedWorkflows: metrics.completedWorkflows,
      rejectedWorkflows: metrics.rejectedWorkflows,
      escalatedWorkflows: metrics.escalatedWorkflows,
      pendingWorkflows: metrics.pendingWorkflows,
      slaCompliancePercent: metrics.slaCompliancePercent,
      avgCycleTimeHours: metrics.averageCycleTimeHours,
      medianCycleTimeHours: metrics.medianCycleTimeHours,
      bottlenecksJson: metrics.approvalBottlenecks as unknown as Prisma.InputJsonValue,
      departmentBreakdownJson:
        metrics.departmentApprovalSpeed as unknown as Prisma.InputJsonValue,
      typeBreakdownJson: metrics.typeBreakdown as unknown as Prisma.InputJsonValue,
      topDelaysJson: metrics.topDelays as unknown as Prisma.InputJsonValue,
      topEscalationsJson: metrics.topEscalations as unknown as Prisma.InputJsonValue,
    };

    return prisma.workflowAnalyticsSnapshot.upsert({
      where: {
        organizationId_snapshotDate: {
          organizationId,
          snapshotDate,
        },
      },
      create: {
        organizationId,
        snapshotDate,
        ...data,
      },
      update: data,
    });
  }

  public async getRawInstancesForMetrics(organizationId: string) {
    return prisma.workflowInstance.findMany({
      where: { organizationId },
      include: {
        escalations: true,
        steps: {
          orderBy: { stepOrder: 'asc' },
        },
      },
    });
  }
}

export const workflowAnalyticsRepository = new WorkflowAnalyticsRepository();
