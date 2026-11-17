import { Request, Response } from 'express';
import { sendSuccess } from '../../core/utils/response.util';
import { ProjectFinanceService, projectFinanceService } from './project-finance.service';

export class ProjectFinanceController {
  constructor(private readonly service: ProjectFinanceService = projectFinanceService) {}

  public getDashboard = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const dashboard = await this.service.getFinancialDashboard(organizationId);
    sendSuccess(res, 'Financial dashboard retrieved successfully', dashboard);
  };

  public getProfitability = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const projectId = req.query.projectId as string | undefined;
    const result = await this.service.getProjectProfitabilities(organizationId, projectId);
    sendSuccess(res, 'Project profitability analytics retrieved successfully', result);
  };

  public addExpense = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const expense = await this.service.addExpense(organizationId, req.body);
    sendSuccess(res, 'Project expense recorded successfully', expense, 201);
  };

  public recordRevenue = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const revenue = await this.service.recordRevenue(organizationId, req.body);
    sendSuccess(res, 'Project revenue recorded successfully', revenue, 201);
  };

  public updateBudget = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const { projectId } = req.params;
    const budget = await this.service.updateBudget(organizationId, projectId, req.body);
    sendSuccess(res, 'Project budget updated successfully', budget);
  };
}

export const projectFinanceController = new ProjectFinanceController();
