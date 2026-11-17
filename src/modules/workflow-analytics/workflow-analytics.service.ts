import { AppError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { FeatureFlagKey } from '../features/features.constants';
import { featuresService } from '../features/features.service';
import {
  ExecutiveDashboardMetrics,
  workflowAnalyticsEngine,
  WorkflowInstanceMetricInput,
} from '../workflow-engines';
import {
  workflowAnalyticsRepository,
  WorkflowAnalyticsRepository,
} from './workflow-analytics.repository';

export class WorkflowAnalyticsService {
  constructor(
    private readonly repository: WorkflowAnalyticsRepository = workflowAnalyticsRepository
  ) {}

  private async assertFeatures(organizationId: string): Promise<void> {
    const isHrms = await featuresService.isFeatureEnabled(organizationId, FeatureFlagKey.HRMS);
    if (!isHrms) {
      throw AppError.forbidden(
        ErrorCode.FEATURE_DISABLED,
        'HRMS module is required for workflow features'
      );
    }
    const isWorkflow = await featuresService.isFeatureEnabled(
      organizationId,
      FeatureFlagKey.WORKFLOW_ENGINE
    );
    if (!isWorkflow) {
      throw AppError.forbidden(
        ErrorCode.FEATURE_DISABLED,
        'WORKFLOW_ENGINE module is not enabled'
      );
    }
  }

  public async getDashboardMetrics(
    organizationId: string
  ): Promise<ExecutiveDashboardMetrics> {
    await this.assertFeatures(organizationId);

    const instances = await this.repository.getRawInstancesForMetrics(organizationId);
    const metricInputs: WorkflowInstanceMetricInput[] = instances.map((inst) => {
      const currentStep = inst.steps.find((s) => s.stepOrder === inst.currentStepOrder);
      const payload = (inst.payloadJson || {}) as Record<string, unknown>;

      return {
        id: inst.id,
        workflowNumber: inst.workflowNumber,
        workflowType: inst.workflowType,
        status: inst.status,
        slaStatus: inst.slaStatus,
        department: (payload.department as string) || null,
        submittedAt: new Date(inst.submittedAt),
        completedAt: inst.completedAt ? new Date(inst.completedAt) : null,
        escalationCount: inst.escalations.length,
        currentStepOrder: inst.currentStepOrder,
        currentStepName: currentStep?.name || null,
      };
    });

    return workflowAnalyticsEngine.computeDashboardMetrics(metricInputs);
  }

  public async captureSnapshot(
    organizationId: string,
    actorUserId?: string
  ) {
    await this.assertFeatures(organizationId);

    const metrics = await this.getDashboardMetrics(organizationId);
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const snapshot = await this.repository.upsertSnapshot(
      organizationId,
      today,
      metrics
    );

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'workflow_analytics.snapshot_captured',
      resource: 'workflow_analytics_snapshots',
      resourceId: snapshot.id,
      newValue: {
        totalWorkflows: metrics.totalWorkflows,
        slaCompliancePercent: metrics.slaCompliancePercent,
      },
    });

    return snapshot;
  }

  public async getSnapshots(organizationId: string, limit: number = 30) {
    await this.assertFeatures(organizationId);
    return this.repository.getSnapshots(organizationId, limit);
  }
}

export const workflowAnalyticsService = new WorkflowAnalyticsService();
