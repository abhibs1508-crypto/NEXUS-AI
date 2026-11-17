import { ConflictError, NotFoundError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { logger } from '../../core/logger/logger';
import { FeatureFlagKey } from '../features/features.constants';
import { featuresService, FeaturesService } from '../features/features.service';
import {
  DesignationsRepository,
  designationsRepository,
  DesignationWithCounts,
} from './designations.repository';
import {
  CreateDesignationDto,
  DesignationResponseDto,
  ListDesignationsQueryDto,
  PaginatedDesignationsResponseDto,
  UpdateDesignationDto,
} from './designations.types';

export class DesignationsService {
  constructor(
    private readonly repository: DesignationsRepository = designationsRepository,
    private readonly features: FeaturesService = featuresService
  ) {}

  private mapResponse(desig: DesignationWithCounts): DesignationResponseDto {
    return {
      id: desig.id,
      organizationId: desig.organizationId,
      title: desig.title,
      level: desig.level,
      description: desig.description,
      counts: {
        employees: desig._count.employees,
      },
      createdAt: desig.createdAt,
      updatedAt: desig.updatedAt,
    };
  }

  public async listDesignations(
    organizationId: string,
    query: ListDesignationsQueryDto
  ): Promise<PaginatedDesignationsResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const { designations, total } = await this.repository.findAllByOrganization({
      organizationId,
      page,
      limit,
      search: query.search,
      level: query.level,
      sortBy: query.sortBy ?? 'level',
      sortOrder: query.sortOrder ?? 'asc',
    });

    return {
      items: designations.map((d) => this.mapResponse(d)),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }

  public async getDesignationById(
    organizationId: string,
    id: string
  ): Promise<DesignationResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const desig = await this.repository.findByIdAndOrganization(id, organizationId);
    if (!desig) {
      throw new NotFoundError(
        'Designation not found in organization',
        ErrorCode.DESIGNATION_NOT_FOUND
      );
    }

    return this.mapResponse(desig);
  }

  public async createDesignation(
    organizationId: string,
    dto: CreateDesignationDto
  ): Promise<DesignationResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const existing = await this.repository.findByTitleAndOrganization(
      dto.title,
      organizationId
    );
    if (existing) {
      throw new ConflictError(
        `Designation '${dto.title}' already exists in this organization`,
        ErrorCode.DESIGNATION_ALREADY_EXISTS
      );
    }

    const created = await this.repository.create({
      organizationId,
      title: dto.title,
      level: dto.level ?? 1,
      description: dto.description,
    });

    logger.info('Created designation in organization', {
      organizationId,
      designationId: created.id,
      title: created.title,
    });

    return this.mapResponse(created);
  }

  public async updateDesignation(
    organizationId: string,
    id: string,
    dto: UpdateDesignationDto
  ): Promise<DesignationResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const existing = await this.repository.findByIdAndOrganization(id, organizationId);
    if (!existing) {
      throw new NotFoundError(
        'Designation not found in organization',
        ErrorCode.DESIGNATION_NOT_FOUND
      );
    }

    if (dto.title && dto.title !== existing.title) {
      const duplicate = await this.repository.findByTitleAndOrganization(
        dto.title,
        organizationId
      );
      if (duplicate && duplicate.id !== id) {
        throw new ConflictError(
          `Designation '${dto.title}' already exists in this organization`,
          ErrorCode.DESIGNATION_ALREADY_EXISTS
        );
      }
    }

    const updated = await this.repository.update(id, {
      ...(dto.title !== undefined ? { title: dto.title } : {}),
      ...(dto.level !== undefined ? { level: dto.level } : {}),
      ...(dto.description !== undefined ? { description: dto.description } : {}),
    });

    logger.info('Updated designation in organization', {
      organizationId,
      designationId: id,
    });

    return this.mapResponse(updated);
  }

  public async deleteDesignation(
    organizationId: string,
    id: string
  ): Promise<{ deleted: boolean }> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const existing = await this.repository.findByIdAndOrganization(id, organizationId);
    if (!existing) {
      throw new NotFoundError(
        'Designation not found in organization',
        ErrorCode.DESIGNATION_NOT_FOUND
      );
    }

    await this.repository.delete(id);

    logger.info('Deleted designation from organization', {
      organizationId,
      designationId: id,
    });

    return { deleted: true };
  }
}

export const designationsService = new DesignationsService();
