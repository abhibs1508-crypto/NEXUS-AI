import { Request, Response, NextFunction } from 'express';
import {
  workflowInstanceStepsService,
  WorkflowInstanceStepsService,
} from './workflow-instance-steps.service';
import { assignStepSchema } from './workflow-instance-steps.validation';

export class WorkflowInstanceStepsController {
  constructor(
    private readonly service: WorkflowInstanceStepsService = workflowInstanceStepsService
  ) {}

  public getStepsByInstance = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const { instanceId } = req.params;
      const data = await this.service.getStepsByInstanceId(organizationId, instanceId);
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

  public assignStep = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const { id } = req.params;
      const dto = assignStepSchema.parse(req.body);
      const data = await this.service.assignStep(organizationId, id, dto);
      res.status(201).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };

  public claimAssignment = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const { id, assignmentId } = req.params;
      const data = await this.service.claimAssignment(organizationId, id, assignmentId);
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };
}

export const workflowInstanceStepsController = new WorkflowInstanceStepsController();
