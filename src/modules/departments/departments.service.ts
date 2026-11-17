import {
  BadRequestError,
  ConflictError,
  NotFoundError,
} from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { logger } from '../../core/logger/logger';
import { FeatureFlagKey } from '../features/features.constants';
import { featuresService, FeaturesService } from '../features/features.service';
import {
  DepartmentsRepository,
  departmentsRepository,
  DepartmentWithRelations,
} from './departments.repository';
import {
  CreateDepartmentDto,
  DepartmentResponseDto,
  ListDepartmentsQueryDto,
  PaginatedDepartmentsResponseDto,
  UpdateDepartmentDto,
} from './departments.types';

export class DepartmentsService {
  constructor(
    private readonly repository: DepartmentsRepository = departmentsRepository,
    private readonly features: FeaturesService = featuresService
  ) {}

  private mapResponse(dept: DepartmentWithRelations): DepartmentResponseDto {
    return {
      id: dept.id,
      organizationId: dept.organizationId,
      parentDepartmentId: dept.parentDepartmentId,
      name: dept.name,
      description: dept.description,
      status: dept.status,
      parentDepartment: dept.parentDepartment,
      subDepartments: dept.subDepartments,
      counts: {
        teams: dept._count.teams,
        employees: dept._count.employees,
      },
      createdAt: dept.createdAt,
      updatedAt: dept.updatedAt,
    };
  }

  public async listDepartments(
    organizationId: string,
    query: ListDepartmentsQueryDto
  ): Promise<PaginatedDepartmentsResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const { departments, total } = await this.repository.findAllByOrganization({
      organizationId,
      page,
      limit,
      search: query.search,
      status: query.status,
      parentDepartmentId: query.parentDepartmentId,
      sortBy: query.sortBy ?? 'name',
      sortOrder: query.sortOrder ?? 'asc',
    });

    return {
      items: departments.map((d) => this.mapResponse(d)),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }

  public async getDepartmentById(
    organizationId: string,
    id: string
  ): Promise<DepartmentResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const dept = await this.repository.findByIdAndOrganization(id, organizationId);
    if (!dept) {
      throw new NotFoundError(
        'Department not found in organization',
        ErrorCode.DEPARTMENT_NOT_FOUND
      );
    }

    return this.mapResponse(dept);
  }

  public async createDepartment(
    organizationId: string,
    dto: CreateDepartmentDto
  ): Promise<DepartmentResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const existing = await this.repository.findByNameAndOrganization(
      dto.name,
      organizationId
    );
    if (existing) {
      throw new ConflictError(
        `Department '${dto.name}' already exists in this organization`,
        ErrorCode.DEPARTMENT_ALREADY_EXISTS
      );
    }

    if (dto.parentDepartmentId) {
      const parent = await this.repository.findByIdAndOrganization(
        dto.parentDepartmentId,
        organizationId
      );
      if (!parent) {
        throw new NotFoundError(
          'Parent department not found in organization',
          ErrorCode.DEPARTMENT_NOT_FOUND
        );
      }
    }

    const created = await this.repository.create({
      organizationId,
      name: dto.name,
      description: dto.description,
      parentDepartmentId: dto.parentDepartmentId ?? null,
      status: dto.status ?? 'ACTIVE',
    });

    logger.info('Created department in organization', {
      organizationId,
      departmentId: created.id,
      name: created.name,
    });

    return this.mapResponse(created);
  }

  public async updateDepartment(
    organizationId: string,
    id: string,
    dto: UpdateDepartmentDto
  ): Promise<DepartmentResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const existing = await this.repository.findByIdAndOrganization(id, organizationId);
    if (!existing) {
      throw new NotFoundError(
        'Department not found in organization',
        ErrorCode.DEPARTMENT_NOT_FOUND
      );
    }

    if (dto.name && dto.name !== existing.name) {
      const duplicate = await this.repository.findByNameAndOrganization(
        dto.name,
        organizationId
      );
      if (duplicate && duplicate.id !== id) {
        throw new ConflictError(
          `Department '${dto.name}' already exists in this organization`,
          ErrorCode.DEPARTMENT_ALREADY_EXISTS
        );
      }
    }

    if (dto.parentDepartmentId !== undefined && dto.parentDepartmentId !== null) {
      if (dto.parentDepartmentId === id) {
        throw new BadRequestError(
          'A department cannot be its own parent department',
          ErrorCode.CIRCULAR_HIERARCHY
        );
      }
      const parent = await this.repository.findByIdAndOrganization(
        dto.parentDepartmentId,
        organizationId
      );
      if (!parent) {
        throw new NotFoundError(
          'Parent department not found in organization',
          ErrorCode.DEPARTMENT_NOT_FOUND
        );
      }
    }

    const updated = await this.repository.update(id, {
      ...(dto.name !== undefined ? { name: dto.name } : {}),
      ...(dto.description !== undefined ? { description: dto.description } : {}),
      ...(dto.parentDepartmentId !== undefined
        ? { parentDepartmentId: dto.parentDepartmentId }
        : {}),
      ...(dto.status !== undefined ? { status: dto.status } : {}),
    });

    logger.info('Updated department in organization', {
      organizationId,
      departmentId: id,
    });

    return this.mapResponse(updated);
  }

  public async deleteDepartment(
    organizationId: string,
    id: string
  ): Promise<{ deleted: boolean }> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const existing = await this.repository.findByIdAndOrganization(id, organizationId);
    if (!existing) {
      throw new NotFoundError(
        'Department not found in organization',
        ErrorCode.DEPARTMENT_NOT_FOUND
      );
    }

    await this.repository.delete(id);

    logger.info('Deleted department from organization', {
      organizationId,
      departmentId: id,
    });

    return { deleted: true };
  }
}

export const departmentsService = new DepartmentsService();
