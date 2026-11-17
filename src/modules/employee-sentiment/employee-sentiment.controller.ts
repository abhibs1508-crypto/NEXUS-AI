import { Request, Response } from 'express';
import { employeeSentimentService } from './employee-sentiment.service';

export class EmployeeSentimentController {
  public getLatest = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const departmentId = req.query.departmentId as string;

    const snapshot = await employeeSentimentService.getLatest(orgId, departmentId);
    res.json({
      success: true,
      data: snapshot,
    });
  };

  public generateSnapshot = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const departmentId = req.body.departmentId as string;

    const snapshot = await employeeSentimentService.generateSnapshot(orgId, departmentId);
    res.status(201).json({
      success: true,
      data: snapshot,
    });
  };

  public getTrends = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const trends = await employeeSentimentService.getTrends(orgId);
    res.json({
      success: true,
      data: trends,
    });
  };
}

export const employeeSentimentController = new EmployeeSentimentController();
