import { Request, Response, NextFunction } from 'express';
import {
  workflowInstancesService,
  WorkflowInstancesService,
} from './workflow-instances.service';
import {
  addWorkflowCommentSchema,
  cancelWorkflowInstanceSchema,
  createWorkflowInstanceSchema,
  workflowInstanceFilterQuerySchema,
} from './workflow-instances.validation';

export class WorkflowInstancesController {
  constructor(
    private readonly service: WorkflowInstancesService = workflowInstancesService
  ) {}

  public getInstances = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const query = workflowInstanceFilterQuerySchema.parse(req.query);
      const result = await this.service.getInstances(organizationId, query);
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

  public getInstanceById = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const { id } = req.params;
      const data = await this.service.getInstanceById(organizationId, id);
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };

  public createInstance = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const dto = createWorkflowInstanceSchema.parse(req.body);
      const ipAddress = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress;
      const data = await this.service.createInstance(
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

  public cancelInstance = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const { id } = req.params;
      const dto = cancelWorkflowInstanceSchema.parse(req.body);
      const ipAddress = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress;
      const data = await this.service.cancelInstance(
        organizationId,
        id,
        dto,
        req.user!.userId,
        ipAddress
      );
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };

  public addComment = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const { id } = req.params;
      const dto = addWorkflowCommentSchema.parse(req.body);
      const ipAddress = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress;
      const data = await this.service.addComment(
        organizationId,
        id,
        dto,
        req.user!.userId,
        req.user?.roles?.[0],
        ipAddress
      );
      res.status(201).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };
}

export const workflowInstancesController = new WorkflowInstancesController();
