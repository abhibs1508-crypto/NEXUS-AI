import { Request, Response } from 'express';
import { UnauthorizedError } from '../../core/exceptions/app-error';
import { sendSuccess } from '../../core/utils/response.util';
import {
  compensationService,
  CompensationService,
} from './compensation.service';
import { IncrementSimulatorQueryDto } from './compensation.types';

export class CompensationController {
  constructor(
    private readonly service: CompensationService = compensationService
  ) {}

  private getAuthContext(req: Request): { organizationId: string; userId: string } {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }
    return {
      organizationId: req.user.organizationId,
      userId: req.user.userId,
    };
  }

  public getDashboard = async (req: Request, res: Response): Promise<void> => {
    const { organizationId } = this.getAuthContext(req);
    const dashboard = await this.service.getDashboard(organizationId);
    sendSuccess(
      res,
      'Employee cost dashboard & payroll analytics retrieved successfully',
      dashboard
    );
  };

  public getBenchmark = async (req: Request, res: Response): Promise<void> => {
    const { organizationId } = this.getAuthContext(req);
    const benchmark = await this.service.getBenchmark(organizationId);
    sendSuccess(
      res,
      'Compensation benchmark report retrieved successfully',
      benchmark
    );
  };

  public simulateIncrement = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const { organizationId } = this.getAuthContext(req);
    const query = req.query as unknown as IncrementSimulatorQueryDto;
    const simulation = await this.service.simulateIncrement(
      organizationId,
      query
    );
    sendSuccess(
      res,
      'Salary increment simulation calculated successfully',
      simulation
    );
  };
}

export const compensationController = new CompensationController();
