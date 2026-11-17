import { Request, Response, NextFunction } from 'express';
import {
  workflowEscalationsService,
  WorkflowEscalationsService,
} from './workflow-escalations.service';
import {
  resolveEscalationSchema,
  triggerEscalationSchema,
  workflowEscalationFilterQuerySchema,
} from './workflow-escalations.validation';

export class WorkflowEscalationsController {
  constructor(
    private readonly service: WorkflowEscalationsService = workflowEscalationsService
  ) {}

  public getEscalations = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const query = workflowEscalationFilterQuerySchema.parse(req.query);
      const result = await this.service.getEscalations(organizationId, query);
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

  public getEscalationById = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const { id } = req.params;
      const data = await this.service.getEscalationById(organizationId, id);
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };

  public triggerEscalation = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const dto = triggerEscalationSchema.parse(req.body);
      const ipAddress = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress;
      const data = await this.service.triggerEscalation(
        organizationId,
        dto,
        req.user!.userId,
        ipAddress
      );
      res.status(201).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };

  public resolveEscalation = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const { id } = req.params;
      const dto = resolveEscalationSchema.parse(req.body);
      const data = await this.service.resolveEscalation(
        organizationId,
        id,
        dto,
        req.user!.userId
      );
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };

  public evaluatePending = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const data = await this.service.evaluatePendingInstances(
        organizationId,
        req.user!.userId
      );
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };
}

export const workflowEscalationsController = new WorkflowEscalationsController();
