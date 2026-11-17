import { WorkflowSlaRule, WorkflowSlaStatus } from '@prisma/client';
import { AppError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { FeatureFlagKey } from '../features/features.constants';
import { featuresService } from '../features/features.service';
import { workflowSlaEngine } from '../workflow-engines';
import { workflowInstancesRepository } from '../workflow-instances/workflow-instances.repository';
import { workflowSlaRepository, WorkflowSlaRepository } from './workflow-sla.repository';
import {
  CreateWorkflowSlaRuleDto,
  UpdateWorkflowSlaRuleDto,
  WorkflowSlaRuleFilterQuery,
} from './workflow-sla.types';

export class WorkflowSlaService {
  constructor(
    private readonly repository: WorkflowSlaRepository = workflowSlaRepository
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

  public async getRules(
    organizationId: string,
    query: WorkflowSlaRuleFilterQuery
  ): Promise<{ data: WorkflowSlaRule[]; total: number }> {
    await this.assertFeatures(organizationId);
    return this.repository.findMany(organizationId, query);
  }

  public async getRuleById(
    organizationId: string,
    id: string
  ): Promise<WorkflowSlaRule> {
    await this.assertFeatures(organizationId);
    const rule = await this.repository.findById(organizationId, id);
    if (!rule) {
      throw AppError.notFound(
        ErrorCode.RESOURCE_NOT_FOUND,
        `Workflow SLA rule ${id} not found`
      );
    }
    return rule;
  }

  public async createRule(
    organizationId: string,
    dto: CreateWorkflowSlaRuleDto,
    actorUserId?: string
  ): Promise<WorkflowSlaRule> {
    await this.assertFeatures(organizationId);

    const created = await this.repository.createRule(organizationId, dto);

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'workflow_sla_rule.created',
      resource: 'workflow_sla_rules',
      resourceId: created.id,
      newValue: { name: created.name, maxDurationMinutes: created.maxDurationMinutes },
    });

    return created;
  }

  public async updateRule(
    organizationId: string,
    id: string,
    dto: UpdateWorkflowSlaRuleDto,
    actorUserId?: string
  ): Promise<WorkflowSlaRule> {
    await this.assertFeatures(organizationId);
    await this.getRuleById(organizationId, id);

    const updated = await this.repository.updateRule(organizationId, id, dto);

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'workflow_sla_rule.updated',
      resource: 'workflow_sla_rules',
      resourceId: id,
      newValue: dto,
    });

    return updated;
  }

  public async evaluateInstanceSla(organizationId: string, instanceId: string) {
    await this.assertFeatures(organizationId);
    const instance = await workflowInstancesRepository.findById(organizationId, instanceId);
    if (!instance) {
      throw AppError.notFound(
        ErrorCode.RESOURCE_NOT_FOUND,
        `Workflow instance ${instanceId} not found`
      );
    }

    const slaRule = await this.repository.findRuleForType(
      organizationId,
      instance.workflowType
    );
    const maxMinutes =
      slaRule?.maxDurationMinutes ??
      workflowSlaEngine.getDefaultSlaMinutes(instance.workflowType);

    const result = workflowSlaEngine.evaluateSla({
      instanceId: instance.id,
      workflowType: instance.workflowType,
      submittedAt: new Date(instance.submittedAt),
      completedAt: instance.completedAt ? new Date(instance.completedAt) : undefined,
      maxDurationMinutes: maxMinutes,
      warningThresholdPercent: slaRule?.warningThresholdPercent ?? 80,
    });

    // Update instance SLA status if changed
    if (result.status !== instance.slaStatus) {
      await workflowInstancesRepository.updateInstanceStatus(instance.id, instance.status, {
        slaStatus: result.status,
      });
    }

    return {
      instanceId: instance.id,
      workflowNumber: instance.workflowNumber,
      workflowType: instance.workflowType,
      evaluation: result,
    };
  }

  public async getSlaMetrics(organizationId: string) {
    await this.assertFeatures(organizationId);

    const instances = await workflowInstancesRepository.findMany(organizationId, {
      limit: 1000,
    });

    const durationsHours: number[] = [];
    let breachedCount = 0;

    for (const inst of instances.data) {
      if (inst.slaStatus === WorkflowSlaStatus.BREACHED) {
        breachedCount++;
      }
      const end = inst.completedAt ? new Date(inst.completedAt) : new Date();
      const dur = Math.max(
        0,
        Number(((end.getTime() - new Date(inst.submittedAt).getTime()) / 3600000).toFixed(2))
      );
      durationsHours.push(dur);
    }

    const metrics = workflowSlaEngine.calculateMetrics({
      approvalDurationsHours: durationsHours,
      totalWorkflows: instances.total,
      breachedCount,
    });

    return metrics;
  }
}

export const workflowSlaService = new WorkflowSlaService();
