import { NotFoundError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditLogger } from '../../core/logger/logger';
import { FeatureFlagKey } from '../features/features.constants';
import { featuresService, FeaturesService } from '../features/features.service';
import { okrsRepository, OkrsRepository, ObjectiveWithRelations } from './okrs.repository';
import {
  CreateKeyResultDto,
  CreateObjectiveDto,
  KeyResultResponseDto,
  ListObjectivesQueryDto,
  ObjectiveResponseDto,
  PaginatedObjectivesResponseDto,
  UpdateKeyResultDto,
} from './okrs.types';

export class OkrsService {
  constructor(
    private readonly repository: OkrsRepository = okrsRepository,
    private readonly features: FeaturesService = featuresService
  ) {}

  private async assertPerformanceFeaturesEnabled(organizationId: string): Promise<void> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.PERFORMANCE);
  }

  private mapObjective(obj: ObjectiveWithRelations): ObjectiveResponseDto {
    const keyResults: KeyResultResponseDto[] = (obj.keyResults ?? []).map((kr) => ({
      id: kr.id,
      objectiveId: kr.objectiveId,
      title: kr.title,
      targetValue: kr.targetValue,
      currentValue: kr.currentValue,
      progressPercentage: kr.progressPercentage,
      status: kr.status,
      createdAt: kr.createdAt,
      updatedAt: kr.updatedAt,
    }));

    const progressPercentage =
      keyResults.length > 0
        ? Math.round(
            (keyResults.reduce((sum, item) => sum + item.progressPercentage, 0) / keyResults.length) * 100
          ) / 100
        : 0;

    return {
      id: obj.id,
      organizationId: obj.organizationId,
      employeeId: obj.employeeId,
      employeeCode: obj.employee?.employeeCode,
      employeeName: obj.employee?.user
        ? `${obj.employee.user.firstName} ${obj.employee.user.lastName}`
        : undefined,
      title: obj.title,
      description: obj.description,
      quarter: obj.quarter,
      year: obj.year,
      status: obj.status,
      progressPercentage,
      createdAt: obj.createdAt,
      updatedAt: obj.updatedAt,
      keyResults,
    };
  }

  public async createObjective(
    organizationId: string,
    dto: CreateObjectiveDto
  ): Promise<ObjectiveResponseDto> {
    await this.assertPerformanceFeaturesEnabled(organizationId);

    const objective = await this.repository.createObjective(organizationId, dto);

    auditLogger.info('Objective created successfully', {
      organizationId,
      objectiveId: objective.id,
      title: objective.title,
    });

    return this.mapObjective(objective);
  }

  public async getObjectiveById(
    organizationId: string,
    id: string
  ): Promise<ObjectiveResponseDto> {
    await this.assertPerformanceFeaturesEnabled(organizationId);

    const objective = await this.repository.findObjectiveById(organizationId, id);
    if (!objective) {
      throw new NotFoundError('Objective not found', ErrorCode.OKR_NOT_FOUND);
    }

    return this.mapObjective(objective);
  }

  public async listObjectives(
    organizationId: string,
    query: ListObjectivesQueryDto
  ): Promise<PaginatedObjectivesResponseDto> {
    await this.assertPerformanceFeaturesEnabled(organizationId);

    const { items, total } = await this.repository.findObjectives(organizationId, query);
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    return {
      items: items.map((o) => this.mapObjective(o)),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  public async addKeyResult(
    organizationId: string,
    objectiveId: string,
    dto: CreateKeyResultDto
  ): Promise<KeyResultResponseDto> {
    await this.assertPerformanceFeaturesEnabled(organizationId);

    const objective = await this.repository.findObjectiveById(organizationId, objectiveId);
    if (!objective) {
      throw new NotFoundError('Objective not found', ErrorCode.OKR_NOT_FOUND);
    }

    const currentVal = dto.currentValue ?? 0;
    const progress = Math.min(100, Math.round((currentVal / dto.targetValue) * 100 * 100) / 100);
    const status = progress >= 100 ? 'COMPLETED' : 'ACTIVE';

    const kr = await this.repository.addKeyResult(organizationId, objectiveId, {
      ...dto,
      currentValue: currentVal,
      progressPercentage: progress,
      status,
    });

    auditLogger.info('Key result added successfully', {
      organizationId,
      objectiveId,
      keyResultId: kr.id,
    });

    return {
      id: kr.id,
      objectiveId: kr.objectiveId,
      title: kr.title,
      targetValue: kr.targetValue,
      currentValue: kr.currentValue,
      progressPercentage: kr.progressPercentage,
      status: kr.status,
      createdAt: kr.createdAt,
      updatedAt: kr.updatedAt,
    };
  }

  public async updateKeyResult(
    organizationId: string,
    keyResultId: string,
    dto: UpdateKeyResultDto
  ): Promise<KeyResultResponseDto> {
    await this.assertPerformanceFeaturesEnabled(organizationId);

    const kr = await this.repository.findKeyResultById(organizationId, keyResultId);
    if (!kr) {
      throw new NotFoundError('Key result not found', ErrorCode.KEY_RESULT_NOT_FOUND);
    }

    const progress = Math.min(100, Math.round((dto.currentValue / kr.targetValue) * 100 * 100) / 100);
    const status = dto.status ?? (progress >= 100 ? 'COMPLETED' : 'ACTIVE');

    const updated = await this.repository.updateKeyResult(organizationId, keyResultId, {
      ...dto,
      progressPercentage: progress,
      status,
    });

    // Check if all parent objective's key results are now completed
    const objective = await this.repository.findObjectiveById(organizationId, kr.objectiveId);
    if (objective && objective.keyResults.length > 0) {
      const allCompleted = objective.keyResults.every((item) =>
        item.id === keyResultId ? progress >= 100 : item.progressPercentage >= 100
      );
      if (allCompleted && objective.status !== 'COMPLETED') {
        await this.repository.updateObjectiveStatus(organizationId, objective.id, 'COMPLETED');
      }
    }

    auditLogger.info('Key result updated successfully', {
      organizationId,
      keyResultId,
      progressPercentage: progress,
      status,
    });

    return {
      id: updated.id,
      objectiveId: updated.objectiveId,
      title: updated.title,
      targetValue: updated.targetValue,
      currentValue: updated.currentValue,
      progressPercentage: updated.progressPercentage,
      status: updated.status,
      createdAt: updated.createdAt,
      updatedAt: updated.updatedAt,
    };
  }
}

export const okrsService = new OkrsService();
