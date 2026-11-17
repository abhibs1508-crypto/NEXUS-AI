import { WorkforceForecast } from '@prisma/client';
import { prisma } from '../../config/database';

export class WorkforcePlanningRepository {
  public async createForecast(
    organizationId: string,
    data: {
      forecastDate: Date;
      resourceDemand: number;
      resourceCapacity: number;
      hiringGap: number;
      forecastType: string;
    }
  ): Promise<WorkforceForecast> {
    return prisma.workforceForecast.create({
      data: {
        organizationId,
        forecastDate: data.forecastDate,
        resourceDemand: data.resourceDemand,
        resourceCapacity: data.resourceCapacity,
        hiringGap: data.hiringGap,
        forecastType: data.forecastType,
      },
    });
  }

  public async getLatestForecast(organizationId: string): Promise<WorkforceForecast | null> {
    return prisma.workforceForecast.findFirst({
      where: { organizationId },
      orderBy: { createdAt: 'desc' },
    });
  }

  public async listForecasts(organizationId: string, limit = 20): Promise<WorkforceForecast[]> {
    return prisma.workforceForecast.findMany({
      where: { organizationId },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  public async getProjectsForDemand(organizationId: string, targetEndDate: Date) {
    const now = new Date();
    return prisma.project.findMany({
      where: {
        organizationId,
        status: { in: ['PLANNED', 'ACTIVE'] },
        startDate: { lte: targetEndDate },
        endDate: { gte: now },
      },
      include: {
        members: {
          select: {
            employeeId: true,
            allocationPercentage: true,
            role: true,
          },
        },
      },
    });
  }

  public async getStaffWithSkills(organizationId: string) {
    return prisma.employee.findMany({
      where: {
        organizationId,
        status: 'ACTIVE',
      },
      include: {
        skills: true,
        resourceAllocations: true,
      },
    });
  }
}

export const workforcePlanningRepository = new WorkforcePlanningRepository();
