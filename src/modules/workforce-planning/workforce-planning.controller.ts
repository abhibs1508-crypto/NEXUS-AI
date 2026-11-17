import { Request, Response } from 'express';
import { sendSuccess } from '../../core/utils/response.util';
import { WorkforcePlanningService, workforcePlanningService } from './workforce-planning.service';
import { ForecastHorizon } from './workforce-planning.types';

export class WorkforcePlanningController {
  constructor(private readonly service: WorkforcePlanningService = workforcePlanningService) {}

  public getForecast = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const horizon = req.query.horizon as unknown as ForecastHorizon | undefined;
    const forecast = await this.service.getLatestForecast(organizationId, horizon);
    sendSuccess(res, 'Workforce forecast retrieved successfully', forecast);
  };

  public generateForecast = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const forecast = await this.service.generateForecast(organizationId, req.body);
    sendSuccess(res, 'Workforce forecast generated successfully', forecast, 201);
  };

  public getDemand = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const horizon = req.query.horizon as unknown as ForecastHorizon | undefined;
    const demand = await this.service.predictDemand(organizationId, horizon);
    sendSuccess(res, 'Resource demand prediction retrieved successfully', demand);
  };

  public getSkillGap = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const skillGap = await this.service.getSkillGapAnalysis(organizationId);
    sendSuccess(res, 'Skill gap analysis retrieved successfully', skillGap);
  };

  public getDashboard = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const dashboard = await this.service.getWorkforceHealthDashboard(organizationId);
    sendSuccess(res, 'Workforce health dashboard retrieved successfully', dashboard);
  };

  public getExecutiveCommandCenter = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const commandCenter = await this.service.getExecutiveCommandCenter(organizationId);
    sendSuccess(res, 'Executive command center metrics retrieved successfully', commandCenter);
  };
}

export const workforcePlanningController = new WorkforcePlanningController();
