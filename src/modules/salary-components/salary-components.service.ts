import {
  BadRequestError,
  ConflictError,
  NotFoundError,
} from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditLogger } from '../../core/logger/logger';
import { FeatureFlagKey } from '../features/features.constants';
import { featuresService, FeaturesService } from '../features/features.service';
import {
  SalaryComponentsRepository,
  salaryComponentsRepository,
  SalaryComponentWithCount,
} from './salary-components.repository';
import {
  CreateSalaryComponentDto,
  ListSalaryComponentsQueryDto,
  PaginatedSalaryComponentsResponseDto,
  SalaryComponentResponseDto,
  UpdateSalaryComponentDto,
} from './salary-components.types';

export class SalaryComponentsService {
  constructor(
    private readonly repository: SalaryComponentsRepository = salaryComponentsRepository,
    private readonly features: FeaturesService = featuresService
  ) {}

  private async assertPayrollFeaturesEnabled(organizationId: string): Promise<void> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.PAYROLL);
  }

  private mapResponse(item: SalaryComponentWithCount): SalaryComponentResponseDto {
    return {
      id: item.id,
      organizationId: item.organizationId,
      name: item.name,
      code: item.code,
      componentType: item.componentType,
      calculationType: item.calculationType,
      isTaxable: item.isTaxable,
      isActive: item.isActive,
      description: item.description,
      structureUsageCount: item._count.structureItems,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    };
  }

  public async listComponents(
    organizationId: string,
    query: ListSalaryComponentsQueryDto
  ): Promise<PaginatedSalaryComponentsResponseDto> {
    await this.assertPayrollFeaturesEnabled(organizationId);

    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const { components, total } = await this.repository.findAllByOrganization({
      organizationId,
      page,
      limit,
      search: query.search,
      componentType: query.componentType,
      isActive: query.isActive,
    });

    return {
      items: components.map((c) => this.mapResponse(c)),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  public async createComponent(
    organizationId: string,
    dto: CreateSalaryComponentDto,
    actorId: string
  ): Promise<SalaryComponentResponseDto> {
    await this.assertPayrollFeaturesEnabled(organizationId);

    const normalizedCode = dto.code.trim().toUpperCase();
    const existing = await this.repository.findByCodeOrName(
      organizationId,
      normalizedCode,
      dto.name.trim()
    );
    if (existing) {
      throw new ConflictError(
        `Salary component with code '${normalizedCode}' or name '${dto.name}' already exists`,
        ErrorCode.SALARY_COMPONENT_ALREADY_EXISTS
      );
    }

    const created = await this.repository.create({
      organizationId,
      name: dto.name.trim(),
      code: normalizedCode,
      componentType: dto.componentType,
      calculationType: dto.calculationType ?? 'FIXED',
      isTaxable: dto.isTaxable ?? true,
      isActive: dto.isActive ?? true,
      description: dto.description ?? null,
    });

    auditLogger.info('Salary component created', {
      action: 'SALARY_COMPONENT_CREATED',
      organizationId,
      actorId,
      componentId: created.id,
      code: created.code,
      componentType: created.componentType,
    });

    return this.mapResponse(created);
  }

  public async updateComponent(
    organizationId: string,
    componentId: string,
    dto: UpdateSalaryComponentDto,
    actorId: string
  ): Promise<SalaryComponentResponseDto> {
    await this.assertPayrollFeaturesEnabled(organizationId);

    const existing = await this.repository.findByIdAndOrganization(
      componentId,
      organizationId
    );
    if (!existing) {
      throw new NotFoundError(
        'Salary component not found in organization',
        ErrorCode.SALARY_COMPONENT_NOT_FOUND
      );
    }

    const nextCode = dto.code ? dto.code.trim().toUpperCase() : existing.code;
    const nextName = dto.name ? dto.name.trim() : existing.name;

    if (nextCode !== existing.code || nextName !== existing.name) {
      const duplicate = await this.repository.findByCodeOrName(
        organizationId,
        nextCode,
        nextName
      );
      if (duplicate && duplicate.id !== componentId) {
        throw new ConflictError(
          `Salary component with code '${nextCode}' or name '${nextName}' already exists`,
          ErrorCode.SALARY_COMPONENT_ALREADY_EXISTS
        );
      }
    }

    const updated = await this.repository.update(componentId, {
      ...(dto.name !== undefined ? { name: nextName } : {}),
      ...(dto.code !== undefined ? { code: nextCode } : {}),
      ...(dto.componentType !== undefined
        ? { componentType: dto.componentType }
        : {}),
      ...(dto.calculationType !== undefined
        ? { calculationType: dto.calculationType }
        : {}),
      ...(dto.isTaxable !== undefined ? { isTaxable: dto.isTaxable } : {}),
      ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
      ...(dto.description !== undefined ? { description: dto.description } : {}),
    });

    auditLogger.info('Salary component updated', {
      action: 'SALARY_COMPONENT_UPDATED',
      organizationId,
      actorId,
      componentId,
    });

    return this.mapResponse(updated);
  }

  public async deleteComponent(
    organizationId: string,
    componentId: string,
    actorId: string
  ): Promise<{ deleted: boolean }> {
    await this.assertPayrollFeaturesEnabled(organizationId);

    const existing = await this.repository.findByIdAndOrganization(
      componentId,
      organizationId
    );
    if (!existing) {
      throw new NotFoundError(
        'Salary component not found in organization',
        ErrorCode.SALARY_COMPONENT_NOT_FOUND
      );
    }

    if (existing._count.structureItems > 0) {
      throw new BadRequestError(
        'Cannot delete salary component that is assigned to one or more salary structures',
        ErrorCode.BAD_REQUEST
      );
    }

    await this.repository.delete(componentId);

    auditLogger.info('Salary component deleted', {
      action: 'SALARY_COMPONENT_DELETED',
      organizationId,
      actorId,
      componentId,
      code: existing.code,
    });

    return { deleted: true };
  }
}

export const salaryComponentsService = new SalaryComponentsService();
