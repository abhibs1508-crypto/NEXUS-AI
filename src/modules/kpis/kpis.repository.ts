import { EmployeeKpi, KpiTemplate, PrismaClient } from '@prisma/client';
import { prisma as defaultPrisma } from '../../config/database';
import { AssignEmployeeKpiDto, CreateKpiTemplateDto, UpdateEmployeeKpiDto } from './kpis.types';

export type EmployeeKpiWithRelations = EmployeeKpi & {
  employee: {
    id: string;
    employeeCode: string;
    user: {
      firstName: string;
      lastName: string;
    };
  };
  kpiTemplate: KpiTemplate;
};

export class KpisRepository {
  constructor(private readonly prisma: PrismaClient = defaultPrisma) {}

  public async createTemplate(
    organizationId: string,
    data: CreateKpiTemplateDto
  ): Promise<KpiTemplate> {
    return this.prisma.kpiTemplate.create({
      data: {
        organizationId,
        name: data.name,
        description: data.description,
        unit: data.unit,
        weight: data.weight ?? 1,
        isActive: data.isActive ?? true,
      },
    });
  }

  public async findTemplates(organizationId: string): Promise<KpiTemplate[]> {
    return this.prisma.kpiTemplate.findMany({
      where: { organizationId },
      orderBy: { name: 'asc' },
    });
  }

  public async findTemplateById(
    organizationId: string,
    id: string
  ): Promise<KpiTemplate | null> {
    return this.prisma.kpiTemplate.findFirst({
      where: { id, organizationId },
    });
  }

  public async assignEmployeeKpi(
    organizationId: string,
    data: AssignEmployeeKpiDto & { achievementPercentage: number; weight: number }
  ): Promise<EmployeeKpiWithRelations> {
    return this.prisma.employeeKpi.create({
      data: {
        organizationId,
        employeeId: data.employeeId,
        kpiTemplateId: data.kpiTemplateId,
        targetValue: data.targetValue,
        actualValue: data.actualValue ?? 0,
        achievementPercentage: data.achievementPercentage,
        weight: data.weight,
      },
      include: {
        employee: {
          select: {
            id: true,
            employeeCode: true,
            user: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
        },
        kpiTemplate: true,
      },
    });
  }

  public async findEmployeeKpis(
    organizationId: string,
    employeeId: string
  ): Promise<EmployeeKpiWithRelations[]> {
    return this.prisma.employeeKpi.findMany({
      where: { organizationId, employeeId },
      include: {
        employee: {
          select: {
            id: true,
            employeeCode: true,
            user: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
        },
        kpiTemplate: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  public async findEmployeeKpiById(
    organizationId: string,
    id: string
  ): Promise<EmployeeKpiWithRelations | null> {
    return this.prisma.employeeKpi.findFirst({
      where: { id, organizationId },
      include: {
        employee: {
          select: {
            id: true,
            employeeCode: true,
            user: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
        },
        kpiTemplate: true,
      },
    });
  }

  public async updateEmployeeKpi(
    _organizationId: string,
    id: string,
    data: UpdateEmployeeKpiDto & { achievementPercentage: number }
  ): Promise<EmployeeKpiWithRelations> {
    return this.prisma.employeeKpi.update({
      where: { id },
      data: {
        actualValue: data.actualValue,
        ...(data.targetValue !== undefined ? { targetValue: data.targetValue } : {}),
        achievementPercentage: data.achievementPercentage,
      },
      include: {
        employee: {
          select: {
            id: true,
            employeeCode: true,
            user: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
        },
        kpiTemplate: true,
      },
    });
  }
}

export const kpisRepository = new KpisRepository();
