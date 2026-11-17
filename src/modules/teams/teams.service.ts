import { ConflictError, NotFoundError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { logger } from '../../core/logger/logger';
import {
  DepartmentsRepository,
  departmentsRepository,
} from '../departments/departments.repository';
import { FeatureFlagKey } from '../features/features.constants';
import { featuresService, FeaturesService } from '../features/features.service';
import {
  TeamsRepository,
  teamsRepository,
  TeamWithRelations,
} from './teams.repository';
import {
  CreateTeamDto,
  ListTeamsQueryDto,
  PaginatedTeamsResponseDto,
  TeamResponseDto,
  UpdateTeamDto,
} from './teams.types';

export class TeamsService {
  constructor(
    private readonly repository: TeamsRepository = teamsRepository,
    private readonly departmentsRepo: DepartmentsRepository = departmentsRepository,
    private readonly features: FeaturesService = featuresService
  ) {}

  private mapResponse(team: TeamWithRelations): TeamResponseDto {
    return {
      id: team.id,
      organizationId: team.organizationId,
      departmentId: team.departmentId,
      name: team.name,
      description: team.description,
      teamLeadId: team.teamLeadId,
      status: team.status,
      department: team.department,
      counts: {
        employees: team._count.employees,
      },
      createdAt: team.createdAt,
      updatedAt: team.updatedAt,
    };
  }

  public async listTeams(
    organizationId: string,
    query: ListTeamsQueryDto
  ): Promise<PaginatedTeamsResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const { teams, total } = await this.repository.findAllByOrganization({
      organizationId,
      page,
      limit,
      search: query.search,
      departmentId: query.departmentId,
      status: query.status,
      sortBy: query.sortBy ?? 'name',
      sortOrder: query.sortOrder ?? 'asc',
    });

    return {
      items: teams.map((t) => this.mapResponse(t)),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }

  public async getTeamById(
    organizationId: string,
    id: string
  ): Promise<TeamResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const team = await this.repository.findByIdAndOrganization(id, organizationId);
    if (!team) {
      throw new NotFoundError('Team not found in organization', ErrorCode.TEAM_NOT_FOUND);
    }

    return this.mapResponse(team);
  }

  public async createTeam(
    organizationId: string,
    dto: CreateTeamDto
  ): Promise<TeamResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const department = await this.departmentsRepo.findByIdAndOrganization(
      dto.departmentId,
      organizationId
    );
    if (!department) {
      throw new NotFoundError(
        'Department not found in organization',
        ErrorCode.DEPARTMENT_NOT_FOUND
      );
    }

    const existing = await this.repository.findByNameInDepartment({
      organizationId,
      departmentId: dto.departmentId,
      name: dto.name,
    });
    if (existing) {
      throw new ConflictError(
        `Team '${dto.name}' already exists in this department`,
        ErrorCode.TEAM_ALREADY_EXISTS
      );
    }

    const created = await this.repository.create({
      organizationId,
      departmentId: dto.departmentId,
      name: dto.name,
      description: dto.description,
      teamLeadId: dto.teamLeadId ?? null,
      status: dto.status ?? 'ACTIVE',
    });

    logger.info('Created team in organization', {
      organizationId,
      teamId: created.id,
      departmentId: dto.departmentId,
    });

    return this.mapResponse(created);
  }

  public async updateTeam(
    organizationId: string,
    id: string,
    dto: UpdateTeamDto
  ): Promise<TeamResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const existing = await this.repository.findByIdAndOrganization(id, organizationId);
    if (!existing) {
      throw new NotFoundError('Team not found in organization', ErrorCode.TEAM_NOT_FOUND);
    }

    const targetDepartmentId = dto.departmentId ?? existing.departmentId;
    if (dto.departmentId && dto.departmentId !== existing.departmentId) {
      const department = await this.departmentsRepo.findByIdAndOrganization(
        dto.departmentId,
        organizationId
      );
      if (!department) {
        throw new NotFoundError(
          'Department not found in organization',
          ErrorCode.DEPARTMENT_NOT_FOUND
        );
      }
    }

    const targetName = dto.name ?? existing.name;
    if (targetName !== existing.name || targetDepartmentId !== existing.departmentId) {
      const duplicate = await this.repository.findByNameInDepartment({
        organizationId,
        departmentId: targetDepartmentId,
        name: targetName,
      });
      if (duplicate && duplicate.id !== id) {
        throw new ConflictError(
          `Team '${targetName}' already exists in this department`,
          ErrorCode.TEAM_ALREADY_EXISTS
        );
      }
    }

    const updated = await this.repository.update(id, {
      ...(dto.departmentId !== undefined ? { departmentId: dto.departmentId } : {}),
      ...(dto.name !== undefined ? { name: dto.name } : {}),
      ...(dto.description !== undefined ? { description: dto.description } : {}),
      ...(dto.teamLeadId !== undefined ? { teamLeadId: dto.teamLeadId } : {}),
      ...(dto.status !== undefined ? { status: dto.status } : {}),
    });

    logger.info('Updated team in organization', {
      organizationId,
      teamId: id,
    });

    return this.mapResponse(updated);
  }

  public async deleteTeam(
    organizationId: string,
    id: string
  ): Promise<{ deleted: boolean }> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const existing = await this.repository.findByIdAndOrganization(id, organizationId);
    if (!existing) {
      throw new NotFoundError('Team not found in organization', ErrorCode.TEAM_NOT_FOUND);
    }

    await this.repository.delete(id);

    logger.info('Deleted team from organization', {
      organizationId,
      teamId: id,
    });

    return { deleted: true };
  }
}

export const teamsService = new TeamsService();
