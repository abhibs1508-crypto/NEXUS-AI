import { WorkflowRule } from '@prisma/client';
import { AppError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { FeatureFlagKey } from '../features/features.constants';
import { featuresService } from '../features/features.service';
import { RuleDefinition, workflowRuleEngine } from '../workflow-engines';
import { workflowRulesRepository, WorkflowRulesRepository } from './workflow-rules.repository';
import {
  CreateWorkflowRuleDto,
  EvaluateWorkflowRuleDto,
  UpdateWorkflowRuleDto,
  WorkflowRuleFilterQuery,
} from './workflow-rules.types';

export class WorkflowRulesService {
  constructor(
    private readonly repository: WorkflowRulesRepository = workflowRulesRepository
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
    query: WorkflowRuleFilterQuery
  ): Promise<{ data: WorkflowRule[]; total: number }> {
    await this.assertFeatures(organizationId);
    return this.repository.findMany(organizationId, query);
  }

  public async getRuleById(
    organizationId: string,
    id: string
  ): Promise<WorkflowRule> {
    await this.assertFeatures(organizationId);
    const rule = await this.repository.findById(organizationId, id);
    if (!rule) {
      throw AppError.notFound(
        ErrorCode.RESOURCE_NOT_FOUND,
        `Workflow rule ${id} not found`
      );
    }
    return rule;
  }

  public async createRule(
    organizationId: string,
    dto: CreateWorkflowRuleDto,
    actorUserId?: string
  ): Promise<WorkflowRule> {
    await this.assertFeatures(organizationId);

    const created = await this.repository.createRule(organizationId, dto);

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'workflow_rule.created',
      resource: 'workflow_rules',
      resourceId: created.id,
      newValue: { name: created.name, triggerEvent: created.triggerEvent },
    });

    return created;
  }

  public async updateRule(
    organizationId: string,
    id: string,
    dto: UpdateWorkflowRuleDto,
    actorUserId?: string
  ): Promise<WorkflowRule> {
    await this.assertFeatures(organizationId);
    await this.getRuleById(organizationId, id);

    const updated = await this.repository.updateRule(organizationId, id, dto);

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'workflow_rule.updated',
      resource: 'workflow_rules',
      resourceId: id,
      newValue: dto,
    });

    return updated;
  }

  public async deleteRule(
    organizationId: string,
    id: string,
    actorUserId?: string
  ): Promise<WorkflowRule> {
    await this.assertFeatures(organizationId);
    await this.getRuleById(organizationId, id);

    const deleted = await this.repository.deleteRule(id);

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'workflow_rule.deleted',
      resource: 'workflow_rules',
      resourceId: id,
    });

    return deleted;
  }

  public async evaluateRule(
    organizationId: string,
    dto: EvaluateWorkflowRuleDto
  ) {
    await this.assertFeatures(organizationId);

    if (dto.ruleId) {
      const rule = await this.getRuleById(organizationId, dto.ruleId);
      const ruleDef: RuleDefinition = {
        id: rule.id,
        name: rule.name,
        triggerEvent: rule.triggerEvent,
        conditions: ((rule as any).conditions || []).map((c: any) => ({
          field: c.field,
          operator: c.operator,
          value: c.value,
          logicalOperator: c.logicalOperator,
        })),
        thenAction: {
          actionType: rule.actionType as any,
          payload: rule.actionPayload as any,
        },
      };

      const result = workflowRuleEngine.evaluateRule(ruleDef, dto.context);
      return { ruleId: rule.id, evaluation: result };
    }

    // Evaluate all active rules
    const rules = await this.repository.findMany(organizationId, { isActive: true });
    const ruleDefs: RuleDefinition[] = rules.data.map((r: any) => ({
      id: r.id,
      name: r.name,
      triggerEvent: r.triggerEvent,
      priority: r.priority,
      conditions: (r.conditions || []).map((c: any) => ({
        field: c.field,
        operator: c.operator,
        value: c.value,
        logicalOperator: c.logicalOperator,
      })),
      thenAction: {
        actionType: r.actionType,
        payload: r.actionPayload,
      },
    }));

    const results = workflowRuleEngine.evaluateRules(ruleDefs, dto.context);
    return { evaluatedCount: rules.total, results };
  }
}

export const workflowRulesService = new WorkflowRulesService();
