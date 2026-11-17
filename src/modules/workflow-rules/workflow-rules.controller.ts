import { Request, Response, NextFunction } from 'express';
import { workflowRulesService, WorkflowRulesService } from './workflow-rules.service';
import {
  createWorkflowRuleSchema,
  evaluateWorkflowRuleSchema,
  updateWorkflowRuleSchema,
  workflowRuleFilterQuerySchema,
} from './workflow-rules.validation';

export class WorkflowRulesController {
  constructor(private readonly service: WorkflowRulesService = workflowRulesService) {}

  public getRules = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const query = workflowRuleFilterQuerySchema.parse(req.query);
      const result = await this.service.getRules(organizationId, query);
      res.status(200).json({
        success: true,
        data: result.data,
        meta: {
          total: result.total,
          page: query.page ?? 1,
          limit: query.limit ?? 20,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  public getRuleById = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const { id } = req.params;
      const data = await this.service.getRuleById(organizationId, id);
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };

  public createRule = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const dto = createWorkflowRuleSchema.parse(req.body);
      const data = await this.service.createRule(
        organizationId,
        dto,
        req.user?.userId
      );
      res.status(201).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };

  public updateRule = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const { id } = req.params;
      const dto = updateWorkflowRuleSchema.parse(req.body);
      const data = await this.service.updateRule(
        organizationId,
        id,
        dto,
        req.user?.userId
      );
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };

  public deleteRule = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const { id } = req.params;
      const data = await this.service.deleteRule(
        organizationId,
        id,
        req.user?.userId
      );
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };

  public evaluateRule = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const dto = evaluateWorkflowRuleSchema.parse(req.body);
      const data = await this.service.evaluateRule(organizationId, dto as any);
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };
}

export const workflowRulesController = new WorkflowRulesController();
