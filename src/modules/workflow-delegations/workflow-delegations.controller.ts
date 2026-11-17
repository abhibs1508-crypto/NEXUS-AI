import { Request, Response, NextFunction } from 'express';
import {
  workflowDelegationsService,
  WorkflowDelegationsService,
} from './workflow-delegations.service';
import {
  createWorkflowDelegationSchema,
  revokeWorkflowDelegationSchema,
  workflowDelegationFilterQuerySchema,
} from './workflow-delegations.validation';

export class WorkflowDelegationsController {
  constructor(
    private readonly service: WorkflowDelegationsService = workflowDelegationsService
  ) {}

  public getDelegations = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const query = workflowDelegationFilterQuerySchema.parse(req.query);
      const result = await this.service.getDelegations(organizationId, query);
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

  public getDelegationById = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const { id } = req.params;
      const data = await this.service.getDelegationById(organizationId, id);
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };

  public createDelegation = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const dto = createWorkflowDelegationSchema.parse(req.body);
      const data = await this.service.createDelegation(
        organizationId,
        dto,
        req.user!.userId
      );
      res.status(201).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };

  public revokeDelegation = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const { id } = req.params;
      const dto = revokeWorkflowDelegationSchema.parse(req.body);
      const data = await this.service.revokeDelegation(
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
}

export const workflowDelegationsController = new WorkflowDelegationsController();
