import os from 'os';
import { prisma } from '../../config/database';
import { env } from '../../config/env';

export interface HealthStatusResult {
  status: 'healthy' | 'degraded' | 'unhealthy';
  service: string;
  environment: string;
  timestamp: string;
  uptimeSeconds: number;
  details?: Record<string, unknown>;
}

export class HealthService {
  public getOverallHealth(): HealthStatusResult {
    return {
      status: 'healthy',
      service: env.APP_NAME,
      environment: env.NODE_ENV,
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
    };
  }

  public async getDatabaseHealth(): Promise<HealthStatusResult> {
    const startMs = Date.now();
    try {
      await prisma.$queryRaw`SELECT 1`;
      const latencyMs = Date.now() - startMs;

      return {
        status: 'healthy',
        service: `${env.APP_NAME}-database`,
        environment: env.NODE_ENV,
        timestamp: new Date().toISOString(),
        uptimeSeconds: Math.floor(process.uptime()),
        details: {
          database: 'mysql',
          connected: true,
          latencyMs,
        },
      };
    } catch (error: unknown) {
      const latencyMs = Date.now() - startMs;
      return {
        status: 'unhealthy',
        service: `${env.APP_NAME}-database`,
        environment: env.NODE_ENV,
        timestamp: new Date().toISOString(),
        uptimeSeconds: Math.floor(process.uptime()),
        details: {
          database: 'mysql',
          connected: false,
          latencyMs,
          error: error instanceof Error ? error.message : 'Database connection check failed',
        },
      };
    }
  }

  public getApplicationHealth(): HealthStatusResult {
    const memoryUsage = process.memoryUsage();
    return {
      status: 'healthy',
      service: env.APP_NAME,
      environment: env.NODE_ENV,
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
      details: {
        nodeVersion: process.version,
        platform: process.platform,
        pid: process.pid,
        cpuCores: os.cpus().length,
        memory: {
          rssBytes: memoryUsage.rss,
          heapTotalBytes: memoryUsage.heapTotal,
          heapUsedBytes: memoryUsage.heapUsed,
        },
      },
    };
  }
}

export const healthService = new HealthService();
