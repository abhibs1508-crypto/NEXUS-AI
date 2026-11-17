import { NotFoundError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditLogger } from '../../core/logger/logger';
import { FeatureFlagKey } from '../features/features.constants';
import { featuresService, FeaturesService } from '../features/features.service';
import { goalsRepository, GoalsRepository, GoalWithRelations } from './goals.repository';
import {
  CreateGoalDto,
  GoalResponseDto,
  ListGoalsQueryDto,
  PaginatedGoalsResponseDto,
  UpdateGoalDto,
  UpdateGoalProgressDto,
} from './goals.types';

export class GoalsService {
  constructor(
    private readonly repository: GoalsRepository = goalsRepository,
    private readonly features: FeaturesService = featuresService
  ) {}

  private async assertPerformanceFeaturesEnabled(organizationId: string): Promise<void> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.PERFORMANCE);
  }

  private mapGoal(g: GoalWithRelations): GoalResponseDto {
    return {
      id: g.id,
      organizationId: g.organizationId,
      employeeId: g.employeeId,
      employeeCode: g.employee?.employeeCode,
      employeeName: g.employee?.user
        ? `${g.employee.user.firstName} ${g.employee.user.lastName}`
        : undefined,
      departmentId: g.departmentId,
      departmentName: g.department?.name,
      teamId: g.teamId,
      teamName: g.team?.name,
      title: g.title,
      description: g.description,
      goalType: g.goalType,
      targetValue: g.targetValue,
      currentValue: g.currentValue,
      progressPercentage: g.progressPercentage,
      status: g.status,
      startDate: g.startDate,
      dueDate: g.dueDate,
      createdAt: g.createdAt,
      updatedAt: g.updatedAt,
      updates: g.updates?.map((u) => ({
        id: u.id,
        goalId: u.goalId,
        employeeId: u.employeeId,
        comment: u.comment,
        progressPercentage: u.progressPercentage,
        createdAt: u.createdAt,
      })),
    };
  }

  public async createGoal(organizationId: string, dto: CreateGoalDto): Promise<GoalResponseDto> {
    await this.assertPerformanceFeaturesEnabled(organizationId);

    const currentVal = dto.currentValue ?? 0;
    const progress = Math.min(100, Math.max(0, Math.round((currentVal / dto.targetValue) * 100 * 100) / 100));
    const status = progress >= 100 ? 'COMPLETED' : progress > 0 ? 'ON_TRACK' : 'DRAFT';

    const goal = await this.repository.create(organizationId, {
      ...dto,
      currentValue: currentVal,
      progressPercentage: progress,
      status,
    });

    auditLogger.info('Goal created successfully', {
      organizationId,
      goalId: goal.id,
      employeeId: goal.employeeId,
      title: goal.title,
    });

    return this.mapGoal(goal);
  }

  public async getGoalById(organizationId: string, id: string): Promise<GoalResponseDto> {
    await this.assertPerformanceFeaturesEnabled(organizationId);

    const goal = await this.repository.findById(organizationId, id);
    if (!goal) {
      throw new NotFoundError('Goal not found', ErrorCode.GOAL_NOT_FOUND);
    }

    return this.mapGoal(goal);
  }

  public async listGoals(
    organizationId: string,
    query: ListGoalsQueryDto
  ): Promise<PaginatedGoalsResponseDto> {
    await this.assertPerformanceFeaturesEnabled(organizationId);

    const { items, total } = await this.repository.findMany(organizationId, query);
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    return {
      items: items.map((g) => this.mapGoal(g)),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  public async updateGoal(
    organizationId: string,
    id: string,
    dto: UpdateGoalDto
  ): Promise<GoalResponseDto> {
    await this.assertPerformanceFeaturesEnabled(organizationId);

    const existing = await this.repository.findById(organizationId, id);
    if (!existing) {
      throw new NotFoundError('Goal not found', ErrorCode.GOAL_NOT_FOUND);
    }

    let progressPercentage = existing.progressPercentage;
    const targetValue = dto.targetValue ?? existing.targetValue;
    const currentValue = dto.currentValue ?? existing.currentValue;

    if (dto.targetValue !== undefined || dto.currentValue !== undefined) {
      progressPercentage = Math.min(
        100,
        Math.max(0, Math.round((currentValue / targetValue) * 100 * 100) / 100)
      );
    }

    const updated = await this.repository.update(organizationId, id, {
      ...dto,
      progressPercentage,
    });

    auditLogger.info('Goal updated successfully', {
      organizationId,
      goalId: id,
    });

    return this.mapGoal(updated);
  }

  public async updateGoalProgress(
    organizationId: string,
    id: string,
    dto: UpdateGoalProgressDto
  ): Promise<GoalResponseDto> {
    await this.assertPerformanceFeaturesEnabled(organizationId);

    const existing = await this.repository.findById(organizationId, id);
    if (!existing) {
      throw new NotFoundError('Goal not found', ErrorCode.GOAL_NOT_FOUND);
    }

    let progressPercentage: number;
    let currentValue = dto.currentValue ?? existing.currentValue;

    if (dto.progressPercentage !== undefined) {
      progressPercentage = Math.min(100, Math.max(0, dto.progressPercentage));
      currentValue = Math.round((progressPercentage / 100) * existing.targetValue * 100) / 100;
    } else {
      progressPercentage = Math.min(
        100,
        Math.max(0, Math.round((currentValue / existing.targetValue) * 100 * 100) / 100)
      );
    }

    let status = existing.status;
    if (progressPercentage >= 100) {
      status = 'COMPLETED';
    } else if (existing.dueDate) {
      const msLeft = new Date(existing.dueDate).getTime() - Date.now();
      const daysLeft = msLeft / (1000 * 60 * 60 * 24);
      if (daysLeft < 7 && progressPercentage < 50) {
        status = 'AT_RISK';
      } else {
        status = 'ON_TRACK';
      }
    } else {
      status = 'ON_TRACK';
    }

    await this.repository.addProgressUpdate(
      organizationId,
      id,
      existing.employeeId,
      dto.comment,
      progressPercentage
    );

    const updated = await this.repository.update(organizationId, id, {
      currentValue,
      progressPercentage,
      status: status as UpdateGoalDto['status'],
    });

    auditLogger.info('Goal progress updated successfully', {
      organizationId,
      goalId: id,
      progressPercentage,
      status,
    });

    return this.mapGoal(updated);
  }
}

export const goalsService = new GoalsService();
