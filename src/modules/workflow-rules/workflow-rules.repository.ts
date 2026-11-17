import { Prisma, WorkflowRule } from '@prisma/client';
import { prisma } from '../../config/database';
import {
  CreateWorkflowRuleDto,
  UpdateWorkflowRuleDto,
  WorkflowRuleFilterQuery,
} from './workflow-rules.types';

export class WorkflowRulesRepository {
  public async findById(
    organizationId: string,
    id: string
  ): Promise<WorkflowRule | null> {
    return prisma.workflowRule.findFirst({
      where: { id, organizationId },
      include: {
        conditions: true,
        template: true,
      },
    });
  }

  public async findMany(
    organizationId: string,
    query: WorkflowRuleFilterQuery
  ): Promise<{ data: WorkflowRule[]; total: number }> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.WorkflowRuleWhereInput = {
      organizationId,
      ...(query.templateId && { templateId: query.templateId }),
      ...(query.triggerEvent && { triggerEvent: query.triggerEvent }),
      ...(query.isActive !== undefined && { isActive: query.isActive }),
    };

    const [data, total] = await Promise.all([
      prisma.workflowRule.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
        include: {
          conditions: true,
        },
      }),
      prisma.workflowRule.count({ where }),
    ]);

    return { data, total };
  }

  public async createRule(
    organizationId: string,
    dto: CreateWorkflowRuleDto
  ): Promise<WorkflowRule> {
    return prisma.workflowRule.create({
      data: {
        organizationId,
        templateId: dto.templateId,
        name: dto.name,
        description: dto.description,
        triggerEvent: dto.triggerEvent,
        conditionExpression: dto.conditionExpression,
        actionType: dto.actionType,
        actionPayload: dto.actionPayload as Prisma.InputJsonValue,
        priority: dto.priority ?? 1,
        isActive: dto.isActive ?? true,
        conditions: dto.conditions
          ? {
              create: dto.conditions.map((c) => ({
                field: c.field,
                operator: c.operator,
                value: c.value,
                logicalOperator: c.logicalOperator ?? 'AND',
                nextStepOrderOnTrue: c.nextStepOrderOnTrue,
                nextStepOrderOnFalse: c.nextStepOrderOnFalse,
              })),
            }
          : undefined,
      },
      include: {
        conditions: true,
      },
    });
  }

  public async updateRule(
    _organizationId: string,
    id: string,
    dto: UpdateWorkflowRuleDto
  ): Promise<WorkflowRule> {
    return prisma.workflowRule.update({
      where: { id },
      data: {
        ...(dto.name && { name: dto.name }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.triggerEvent && { triggerEvent: dto.triggerEvent }),
        ...(dto.conditionExpression && { conditionExpression: dto.conditionExpression }),
        ...(dto.actionType && { actionType: dto.actionType }),
        ...(dto.actionPayload && { actionPayload: dto.actionPayload as Prisma.InputJsonValue }),
        ...(dto.priority !== undefined && { priority: dto.priority }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
      },
      include: {
        conditions: true,
      },
    });
  }

  public async deleteRule(id: string): Promise<WorkflowRule> {
    return prisma.workflowRule.delete({
      where: { id },
    });
  }
}

export const workflowRulesRepository = new WorkflowRulesRepository();
