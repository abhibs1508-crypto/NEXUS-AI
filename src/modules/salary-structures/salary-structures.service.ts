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
  SalaryStructuresRepository,
  salaryStructuresRepository,
  SalaryStructureWithDetails,
} from './salary-structures.repository';
import {
  CreateSalaryStructureDto,
  ListSalaryStructuresQueryDto,
  PaginatedSalaryStructuresResponseDto,
  SalaryStructureItemInputDto,
  SalaryStructureResponseDto,
  UpdateSalaryStructureDto,
} from './salary-structures.types';

export class SalaryStructuresService {
  constructor(
    private readonly repository: SalaryStructuresRepository = salaryStructuresRepository,
    private readonly features: FeaturesService = featuresService
  ) {}

  private async assertPayrollFeaturesEnabled(organizationId: string): Promise<void> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.PAYROLL);
  }

  private mapResponse(
    structure: SalaryStructureWithDetails
  ): SalaryStructureResponseDto {
    return {
      id: structure.id,
      organizationId: structure.organizationId,
      name: structure.name,
      description: structure.description,
      isActive: structure.isActive,
      items: structure.items.map((item) => ({
        id: item.id,
        salaryStructureId: item.salaryStructureId,
        salaryComponentId: item.salaryComponentId,
        value: item.value,
        valueType: item.valueType,
        displayOrder: item.displayOrder,
        component: {
          id: item.salaryComponent.id,
          name: item.salaryComponent.name,
          code: item.salaryComponent.code,
          componentType: item.salaryComponent.componentType,
          calculationType: item.salaryComponent.calculationType,
          isTaxable: item.salaryComponent.isTaxable,
        },
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
      })),
      assignedEmployeesCount: structure._count.employeeSalaries,
      createdAt: structure.createdAt,
      updatedAt: structure.updatedAt,
    };
  }

  private async validateStructureItems(
    organizationId: string,
    items: SalaryStructureItemInputDto[]
  ): Promise<void> {
    if (items.length === 0) {
      return;
    }

    const uniqueIds = Array.from(new Set(items.map((i) => i.salaryComponentId)));
    if (uniqueIds.length !== items.length) {
      throw new BadRequestError(
        'Duplicate salaryComponentId entries are not allowed within the same salary structure',
        ErrorCode.BAD_REQUEST
      );
    }

    for (const item of items) {
      if (item.value < 0) {
        throw new BadRequestError(
          'Salary structure component values cannot be negative',
          ErrorCode.NEGATIVE_SALARY_NOT_ALLOWED
        );
      }
    }

    const foundComponents =
      await this.repository.findOrganizationComponentsByIds(
        organizationId,
        uniqueIds
      );
    if (foundComponents.length !== uniqueIds.length) {
      throw new NotFoundError(
        'One or more salary components do not exist in this organization',
        ErrorCode.SALARY_COMPONENT_NOT_FOUND
      );
    }
  }

  public async listStructures(
    organizationId: string,
    query: ListSalaryStructuresQueryDto
  ): Promise<PaginatedSalaryStructuresResponseDto> {
    await this.assertPayrollFeaturesEnabled(organizationId);

    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const { structures, total } = await this.repository.findAllByOrganization({
      organizationId,
      page,
      limit,
      search: query.search,
      isActive: query.isActive,
    });

    return {
      items: structures.map((s) => this.mapResponse(s)),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  public async getStructureById(
    organizationId: string,
    structureId: string
  ): Promise<SalaryStructureResponseDto> {
    await this.assertPayrollFeaturesEnabled(organizationId);

    const structure = await this.repository.findByIdAndOrganization(
      structureId,
      organizationId
    );
    if (!structure) {
      throw new NotFoundError(
        'Salary structure not found in organization',
        ErrorCode.SALARY_STRUCTURE_NOT_FOUND
      );
    }

    return this.mapResponse(structure);
  }

  public async createStructure(
    organizationId: string,
    dto: CreateSalaryStructureDto,
    actorId: string
  ): Promise<SalaryStructureResponseDto> {
    await this.assertPayrollFeaturesEnabled(organizationId);

    const trimmedName = dto.name.trim();
    const existing = await this.repository.findByNameAndOrganization(
      trimmedName,
      organizationId
    );
    if (existing) {
      throw new ConflictError(
        `Salary structure '${trimmedName}' already exists in this organization`,
        ErrorCode.SALARY_STRUCTURE_ALREADY_EXISTS
      );
    }

    const items = dto.items ?? [];
    await this.validateStructureItems(organizationId, items);

    const created = await this.repository.create({
      organizationId,
      name: trimmedName,
      description: dto.description ?? null,
      isActive: dto.isActive ?? true,
      items,
    });

    auditLogger.info('Salary structure created', {
      action: 'SALARY_STRUCTURE_CREATED',
      organizationId,
      actorId,
      structureId: created.id,
      name: created.name,
      itemsCount: created.items.length,
    });

    return this.mapResponse(created);
  }

  public async updateStructure(
    organizationId: string,
    structureId: string,
    dto: UpdateSalaryStructureDto,
    actorId: string
  ): Promise<SalaryStructureResponseDto> {
    await this.assertPayrollFeaturesEnabled(organizationId);

    const existing = await this.repository.findByIdAndOrganization(
      structureId,
      organizationId
    );
    if (!existing) {
      throw new NotFoundError(
        'Salary structure not found in organization',
        ErrorCode.SALARY_STRUCTURE_NOT_FOUND
      );
    }

    if (dto.name && dto.name.trim() !== existing.name) {
      const duplicate = await this.repository.findByNameAndOrganization(
        dto.name.trim(),
        organizationId
      );
      if (duplicate && duplicate.id !== structureId) {
        throw new ConflictError(
          `Salary structure '${dto.name.trim()}' already exists in this organization`,
          ErrorCode.SALARY_STRUCTURE_ALREADY_EXISTS
        );
      }
    }

    if (dto.items !== undefined) {
      await this.validateStructureItems(organizationId, dto.items);
    }

    const updated = await this.repository.update(structureId, {
      name: dto.name ? dto.name.trim() : undefined,
      description: dto.description,
      isActive: dto.isActive,
      items: dto.items,
    });

    auditLogger.info('Salary structure updated', {
      action: 'SALARY_STRUCTURE_UPDATED',
      organizationId,
      actorId,
      structureId,
    });

    return this.mapResponse(updated);
  }

  public async deleteStructure(
    organizationId: string,
    structureId: string,
    actorId: string
  ): Promise<{ deleted: boolean }> {
    await this.assertPayrollFeaturesEnabled(organizationId);

    const existing = await this.repository.findByIdAndOrganization(
      structureId,
      organizationId
    );
    if (!existing) {
      throw new NotFoundError(
        'Salary structure not found in organization',
        ErrorCode.SALARY_STRUCTURE_NOT_FOUND
      );
    }

    if (existing._count.employeeSalaries > 0) {
      throw new BadRequestError(
        'Cannot delete salary structure that is currently assigned to employees',
        ErrorCode.BAD_REQUEST
      );
    }

    await this.repository.delete(structureId);

    auditLogger.info('Salary structure deleted', {
      action: 'SALARY_STRUCTURE_DELETED',
      organizationId,
      actorId,
      structureId,
      name: existing.name,
    });

    return { deleted: true };
  }
}

export const salaryStructuresService = new SalaryStructuresService();
