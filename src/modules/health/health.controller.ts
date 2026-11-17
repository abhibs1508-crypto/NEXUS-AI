import { Request, Response } from 'express';
import { getRequestId } from '../../core/context/request-context';
import { healthService, HealthService } from './health.service';

export class HealthController {
  constructor(private readonly service: HealthService = healthService) {}

  public getHealth = (_req: Request, res: Response): void => {
    const result = this.service.getOverallHealth();
    const requestId = getRequestId();
    res.status(200).json({
      success: true,
      status: result.status,
      message: 'NEXUS AI Platform API is operational',
      data: result,
      ...(requestId ? { request_id: requestId } : {}),
    });
  };

  public getDatabaseHealth = async (_req: Request, res: Response): Promise<void> => {
    const result = await this.service.getDatabaseHealth();
    const requestId = getRequestId();
    const isHealthy = result.status === 'healthy';
    res.status(isHealthy ? 200 : 503).json({
      success: isHealthy,
      status: result.status,
      message: isHealthy ? 'Database connection is healthy' : 'Database connection is unhealthy',
      data: result,
      ...(requestId ? { request_id: requestId } : {}),
    });
  };

  public getApplicationHealth = (_req: Request, res: Response): void => {
    const result = this.service.getApplicationHealth();
    const requestId = getRequestId();
    res.status(200).json({
      success: true,
      status: result.status,
      message: 'Application runtime is healthy',
      data: result,
      ...(requestId ? { request_id: requestId } : {}),
    });
  };
}

export const healthController = new HealthController();
