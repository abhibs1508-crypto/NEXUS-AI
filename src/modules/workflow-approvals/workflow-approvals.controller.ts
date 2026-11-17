import { Request, Response, NextFunction } from 'express';
import {
  workflowApprovalsService,
  WorkflowApprovalsService,
} from './workflow-approvals.service';
import {
  pendingApprovalsFilterQuerySchema,
  submitApprovalDecisionSchema,
} from './workflow-approvals.validation';

export class WorkflowApprovalsController {
  constructor(
    private readonly service: WorkflowApprovalsService = workflowApprovalsService
  ) {}

  public getPendingApprovals = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const query = pendingApprovalsFilterQuerySchema.parse(req.query);
      const result = await this.service.getPendingApprovals(organizationId, query);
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

  public getApprovalById = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const { id } = req.params;
      const data = await this.service.getApprovalById(organizationId, id);
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };

  public submitDecision = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const organizationId = req.user!.organizationId!;
      const { id } = req.params;
      const dto = submitApprovalDecisionSchema.parse(req.body);
      const ipAddress = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress;
      const data = await this.service.submitDecision(
        organizationId,
        id,
        dto,
        req.user!.userId,
        req.user?.roles || [],
        ipAddress
      );
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  };
}

export const workflowApprovalsController = new WorkflowApprovalsController();
