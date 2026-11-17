import { Request, Response } from 'express';
import { sendSuccess } from '../../core/utils/response.util';
import { UtilizationService, utilizationService } from './utilization.service';
import { ListUtilizationQuery } from './utilization.types';

export class UtilizationController {
  constructor(private readonly service: UtilizationService = utilizationService) {}

  public getUtilization = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const result = await this.service.getUtilizationOverview(
      organizationId,
      req.query as unknown as ListUtilizationQuery
    );
    sendSuccess(res, 'Utilization metrics retrieved successfully', result);
  };

  public getHeatmap = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const result = await this.service.getUtilizationOverview(
      organizationId,
      req.query as unknown as ListUtilizationQuery
    );
    sendSuccess(res, 'Resource heatmap retrieved successfully', result);
  };
}

export const utilizationController = new UtilizationController();
