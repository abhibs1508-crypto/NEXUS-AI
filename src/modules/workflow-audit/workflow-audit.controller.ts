import { Request, Response, NextFunction } from 'express';
import { workflowAuditService, WorkflowAuditService } from './workflow-audit.service';
import { workflowAuditFilterQuerySchema } from './workflow-audit.validation';

export class WorkflowAuditController {
  constructor(private readonly service: WorkflowAuditService = workflowAuditService) {}

  public getAuditEvents = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const query = workflowAuditFilterQuerySchema.parse(req.query);
      const result = await this.service.getAuditEvents(organizationId, query);
      res.status(200).json({
        success: true,
        data: result.data,
        meta: {
          total: result.total,
          page: query.page ?? 1,
          limit: query.limit ?? 50,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  public getAuditEventById = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const { id } = req.params;
      const data = await this.service.getAuditEventById(organizationId, id);
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };
}

export const workflowAuditController = new WorkflowAuditController();
