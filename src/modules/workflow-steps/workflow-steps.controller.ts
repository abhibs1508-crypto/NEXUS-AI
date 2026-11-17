import { Request, Response, NextFunction } from 'express';
import { workflowStepsService, WorkflowStepsService } from './workflow-steps.service';
import { createStepSchema, updateStepSchema } from './workflow-steps.validation';

export class WorkflowStepsController {
  constructor(private readonly service: WorkflowStepsService = workflowStepsService) {}

  public getStepsByVersion = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const { versionId } = req.params;
      const data = await this.service.getStepsByVersionId(organizationId, versionId);
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };

  public getStepById = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const { id } = req.params;
      const data = await this.service.getStepById(organizationId, id);
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };

  public createStep = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const dto = createStepSchema.parse(req.body);
      const data = await this.service.createStep(organizationId, dto, req.user?.userId);
      res.status(201).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };

  public updateStep = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const { id } = req.params;
      const dto = updateStepSchema.parse(req.body);
      const data = await this.service.updateStep(organizationId, id, dto, req.user?.userId);
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };

  public deleteStep = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const { id } = req.params;
      const data = await this.service.deleteStep(organizationId, id, req.user?.userId);
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };
}

export const workflowStepsController = new WorkflowStepsController();
