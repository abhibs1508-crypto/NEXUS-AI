import { Request, Response, NextFunction } from 'express';
import { workflowSlaService, WorkflowSlaService } from './workflow-sla.service';
import {
  createWorkflowSlaRuleSchema,
  updateWorkflowSlaRuleSchema,
  workflowSlaRuleFilterQuerySchema,
} from './workflow-sla.validation';

export class WorkflowSlaController {
  constructor(private readonly service: WorkflowSlaService = workflowSlaService) {}

  public getRules = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const query = workflowSlaRuleFilterQuerySchema.parse(req.query);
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
      const dto = createWorkflowSlaRuleSchema.parse(req.body);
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
      const dto = updateWorkflowSlaRuleSchema.parse(req.body);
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

  public evaluateInstance = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const { id } = req.params;
      const data = await this.service.evaluateInstanceSla(organizationId, id);
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };

  public getMetrics = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const data = await this.service.getSlaMetrics(organizationId);
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };
}

export const workflowSlaController = new WorkflowSlaController();
