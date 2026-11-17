import { NotFoundError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditLogger } from '../../core/logger/logger';
import { FeatureFlagKey } from '../features/features.constants';
import { featuresService, FeaturesService } from '../features/features.service';
import { EmployeeKpiWithRelations, kpisRepository, KpisRepository } from './kpis.repository';
import {
  AssignEmployeeKpiDto,
  CreateKpiTemplateDto,
  EmployeeKpiResponseDto,
  EmployeeKpiSummaryResponseDto,
  KpiTemplateResponseDto,
  UpdateEmployeeKpiDto,
} from './kpis.types';

export class KpisService {
  constructor(
    private readonly repository: KpisRepository = kpisRepository,
    private readonly features: FeaturesService = featuresService
  ) {}

  private async assertPerformanceFeaturesEnabled(organizationId: string): Promise<void> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.PERFORMANCE);
  }

  private mapEmployeeKpi(kpi: EmployeeKpiWithRelations): EmployeeKpiResponseDto {
    return {
      id: kpi.id,
      organizationId: kpi.organizationId,
      employeeId: kpi.employeeId,
      employeeCode: kpi.employee?.employeeCode,
      employeeName: kpi.employee?.user
        ? `${kpi.employee.user.firstName} ${kpi.employee.user.lastName}`
        : undefined,
      kpiTemplateId: kpi.kpiTemplateId,
      kpiTemplateName: kpi.kpiTemplate?.name,
      unit: kpi.kpiTemplate?.unit,
      targetValue: kpi.targetValue,
      actualValue: kpi.actualValue,
      achievementPercentage: kpi.achievementPercentage,
      weight: kpi.weight,
      createdAt: kpi.createdAt,
      updatedAt: kpi.updatedAt,
    };
  }

  public async createTemplate(
    organizationId: string,
    dto: CreateKpiTemplateDto
  ): Promise<KpiTemplateResponseDto> {
    await this.assertPerformanceFeaturesEnabled(organizationId);

    const template = await this.repository.createTemplate(organizationId, dto);

    auditLogger.info('KPI template created successfully', {
      organizationId,
      templateId: template.id,
      name: template.name,
    });

    return template;
  }

  public async listTemplates(organizationId: string): Promise<KpiTemplateResponseDto[]> {
    await this.assertPerformanceFeaturesEnabled(organizationId);
    return this.repository.findTemplates(organizationId);
  }

  public async assignEmployeeKpi(
    organizationId: string,
    dto: AssignEmployeeKpiDto
  ): Promise<EmployeeKpiResponseDto> {
    await this.assertPerformanceFeaturesEnabled(organizationId);

    const template = await this.repository.findTemplateById(organizationId, dto.kpiTemplateId);
    if (!template) {
      throw new NotFoundError('KPI template not found', ErrorCode.KPI_TEMPLATE_NOT_FOUND);
    }

    const weight = dto.weight ?? template.weight;
    const actual = dto.actualValue ?? 0;
    const achievementPercentage =
      dto.targetValue > 0
        ? Math.round((actual / dto.targetValue) * 100 * 100) / 100
        : 0;

    const assigned = await this.repository.assignEmployeeKpi(organizationId, {
      ...dto,
      weight,
      actualValue: actual,
      achievementPercentage,
    });

    auditLogger.info('KPI assigned to employee successfully', {
      organizationId,
      employeeId: dto.employeeId,
      kpiTemplateId: dto.kpiTemplateId,
    });

    return this.mapEmployeeKpi(assigned);
  }

  public async getEmployeeKpis(
    organizationId: string,
    employeeId: string
  ): Promise<EmployeeKpiSummaryResponseDto> {
    await this.assertPerformanceFeaturesEnabled(organizationId);

    const items = await this.repository.findEmployeeKpis(organizationId, employeeId);
    const mapped = items.map((i) => this.mapEmployeeKpi(i));

    let overallKpiScore = 0;
    if (mapped.length > 0) {
      const totalWeightedAchievement = mapped.reduce(
        (sum, item) => sum + item.achievementPercentage * item.weight,
        0
      );
      const totalWeight = mapped.reduce((sum, item) => sum + item.weight, 0);
      overallKpiScore =
        totalWeight > 0 ? Math.round((totalWeightedAchievement / totalWeight) * 100) / 100 : 0;
    }

    return {
      employeeId,
      overallKpiScore,
      totalKpis: mapped.length,
      kpis: mapped,
    };
  }

  public async updateEmployeeKpi(
    organizationId: string,
    id: string,
    dto: UpdateEmployeeKpiDto
  ): Promise<EmployeeKpiResponseDto> {
    await this.assertPerformanceFeaturesEnabled(organizationId);

    const existing = await this.repository.findEmployeeKpiById(organizationId, id);
    if (!existing) {
      throw new NotFoundError('Employee KPI not found', ErrorCode.EMPLOYEE_KPI_NOT_FOUND);
    }

    const targetValue = dto.targetValue ?? existing.targetValue;
    const achievementPercentage =
      targetValue > 0
        ? Math.round((dto.actualValue / targetValue) * 100 * 100) / 100
        : 0;

    const updated = await this.repository.updateEmployeeKpi(organizationId, id, {
      ...dto,
      achievementPercentage,
    });

    auditLogger.info('Employee KPI updated successfully', {
      organizationId,
      employeeKpiId: id,
      actualValue: dto.actualValue,
      achievementPercentage,
    });

    return this.mapEmployeeKpi(updated);
  }
}

export const kpisService = new KpisService();
