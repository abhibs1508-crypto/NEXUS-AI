import { Request, Response, NextFunction } from 'express';
import {
  workflowTemplatesService,
  WorkflowTemplatesService,
} from './workflow-templates.service';
import {
  createTemplateVersionSchema,
  createWorkflowTemplateSchema,
  updateWorkflowTemplateSchema,
  workflowTemplateFilterQuerySchema,
} from './workflow-templates.validation';

export class WorkflowTemplatesController {
  constructor(
    private readonly service: WorkflowTemplatesService = workflowTemplatesService
  ) {}

  public getTemplates = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const query = workflowTemplateFilterQuerySchema.parse(req.query);
      const result = await this.service.getTemplates(organizationId, query);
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

  public getTemplateById = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const { id } = req.params;
      const data = await this.service.getTemplateById(organizationId, id);
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };

  public createTemplate = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const dto = createWorkflowTemplateSchema.parse(req.body);
      const data = await this.service.createTemplate(
        organizationId,
        dto,
        req.user?.userId
      );
      res.status(201).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };

  public updateTemplate = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const { id } = req.params;
      const dto = updateWorkflowTemplateSchema.parse(req.body);
      const data = await this.service.updateTemplate(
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

  public createNewVersion = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const { id } = req.params;
      const dto = createTemplateVersionSchema.parse(req.body);
      const data = await this.service.createNewVersion(
        organizationId,
        id,
        dto,
        req.user?.userId
      );
      res.status(201).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };

  public seedDefaults = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const data = await this.service.seedDefaultTemplates(
        organizationId,
        req.user?.userId
      );
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };
}

export const workflowTemplatesController = new WorkflowTemplatesController();
