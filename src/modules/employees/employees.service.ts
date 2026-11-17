import crypto from 'crypto';
import { prisma } from '../../config/database';
import { passwordService } from '../../core/auth/password.service';
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
} from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { logger } from '../../core/logger/logger';
import {
  cloudinaryStorageService,
  CloudinaryStorageService,
} from '../../core/storage/cloudinary.service';
import {
  DepartmentsRepository,
  departmentsRepository,
} from '../departments/departments.repository';
import {
  DesignationsRepository,
  designationsRepository,
} from '../designations/designations.repository';
import { FeatureFlagKey } from '../features/features.constants';
import { featuresService, FeaturesService } from '../features/features.service';
import { TeamsRepository, teamsRepository } from '../teams/teams.repository';
import {
  EmployeesRepository,
  employeesRepository,
  EmployeeWithRelations,
} from './employees.repository';
import {
  CreateEmployeeAssetDto,
  CreateEmployeeDocumentDto,
  CreateEmployeeDto,
  CreateEmployeeSkillDto,
  EmployeeAssetResponseDto,
  EmployeeDocumentResponseDto,
  EmployeeReportingTreeResponseDto,
  EmployeeResponseDto,
  EmployeeSkillResponseDto,
  ListEmployeesQueryDto,
  PaginatedEmployeesResponseDto,
  ReportingTreeNodeDto,
  UpdateEmployeeAssetDto,
  UpdateEmployeeDto,
  UpdateEmployeeSkillDto,
} from './employees.types';

export class EmployeesService {
  constructor(
    private readonly repository: EmployeesRepository = employeesRepository,
    private readonly departmentsRepo: DepartmentsRepository = departmentsRepository,
    private readonly teamsRepo: TeamsRepository = teamsRepository,
    private readonly designationsRepo: DesignationsRepository = designationsRepository,
    private readonly features: FeaturesService = featuresService,
    private readonly storage: CloudinaryStorageService = cloudinaryStorageService
  ) {}

  private mapEmployeeResponse(emp: EmployeeWithRelations): EmployeeResponseDto {
    return {
      id: emp.id,
      organizationId: emp.organizationId,
      userId: emp.userId,
      employeeCode: emp.employeeCode,
      departmentId: emp.departmentId,
      teamId: emp.teamId,
      designationId: emp.designationId,
      managerId: emp.managerId,
      joiningDate: emp.joiningDate,
      employmentType: emp.employmentType,
      status: emp.status,
      user: emp.user,
      department: emp.department,
      team: emp.team,
      designation: emp.designation,
      manager: emp.manager
        ? {
            id: emp.manager.id,
            employeeCode: emp.manager.employeeCode,
            firstName: emp.manager.user.firstName,
            lastName: emp.manager.user.lastName,
          }
        : null,
      skills: emp.skills,
      documents: emp.documents,
      assets: emp.assets,
      directReportsCount: emp._count.directReports,
      createdAt: emp.createdAt,
      updatedAt: emp.updatedAt,
    };
  }

  private async validateForeignKeys(params: {
    organizationId: string;
    employeeId?: string;
    departmentId?: string | null;
    teamId?: string | null;
    designationId?: string | null;
    managerId?: string | null;
  }): Promise<void> {
    if (params.departmentId) {
      const dept = await this.departmentsRepo.findByIdAndOrganization(
        params.departmentId,
        params.organizationId
      );
      if (!dept) {
        throw new NotFoundError(
          'Department not found in organization',
          ErrorCode.DEPARTMENT_NOT_FOUND
        );
      }
    }

    if (params.teamId) {
      const team = await this.teamsRepo.findByIdAndOrganization(
        params.teamId,
        params.organizationId
      );
      if (!team) {
        throw new NotFoundError(
          'Team not found in organization',
          ErrorCode.TEAM_NOT_FOUND
        );
      }
    }

    if (params.designationId) {
      const desig = await this.designationsRepo.findByIdAndOrganization(
        params.designationId,
        params.organizationId
      );
      if (!desig) {
        throw new NotFoundError(
          'Designation not found in organization',
          ErrorCode.DESIGNATION_NOT_FOUND
        );
      }
    }

    if (params.managerId) {
      if (params.employeeId && params.managerId === params.employeeId) {
        throw new BadRequestError(
          'An employee cannot be their own manager',
          ErrorCode.CIRCULAR_HIERARCHY
        );
      }

      const manager = await this.repository.findByIdAndOrganization(
        params.managerId,
        params.organizationId
      );
      if (!manager) {
        throw new NotFoundError(
          'Manager employee not found in organization',
          ErrorCode.EMPLOYEE_NOT_FOUND
        );
      }

      if (params.employeeId) {
        const allEmployees = await this.repository.findAllHierarchyNodesByOrganization(
          params.organizationId
        );
        const managerMap = new Map<string, string | null>(
          allEmployees.map((e) => [e.id, e.managerId])
        );

        let currentManagerId: string | null | undefined = params.managerId;
        const visited = new Set<string>([params.employeeId]);

        while (currentManagerId) {
          if (visited.has(currentManagerId)) {
            throw new BadRequestError(
              'Circular manager reporting hierarchy detected',
              ErrorCode.CIRCULAR_HIERARCHY
            );
          }
          visited.add(currentManagerId);
          currentManagerId = managerMap.get(currentManagerId);
        }
      }
    }
  }

  public async listEmployees(
    organizationId: string,
    query: ListEmployeesQueryDto
  ): Promise<PaginatedEmployeesResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const { employees, total } = await this.repository.findAllByOrganization({
      organizationId,
      page,
      limit,
      search: query.search,
      name: query.name,
      employeeCode: query.employeeCode,
      departmentId: query.departmentId,
      teamId: query.teamId,
      designationId: query.designationId,
      managerId: query.managerId,
      status: query.status,
      employmentType: query.employmentType,
      sortBy: query.sortBy ?? 'employeeCode',
      sortOrder: query.sortOrder ?? 'asc',
    });

    return {
      items: employees.map((e) => this.mapEmployeeResponse(e)),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }

  public async getEmployeeById(
    organizationId: string,
    id: string
  ): Promise<EmployeeResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const emp = await this.repository.findByIdAndOrganization(id, organizationId);
    if (!emp) {
      throw new NotFoundError(
        'Employee not found in organization',
        ErrorCode.EMPLOYEE_NOT_FOUND
      );
    }

    return this.mapEmployeeResponse(emp);
  }

  public async createEmployee(
    organizationId: string,
    dto: CreateEmployeeDto
  ): Promise<EmployeeResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    let targetUserId = dto.userId;

    if (!targetUserId) {
      if (!dto.email || !dto.firstName || !dto.lastName) {
        throw new BadRequestError(
          'Either userId or email, firstName, and lastName must be provided',
          ErrorCode.VALIDATION_ERROR
        );
      }

      // Check if user already exists in organization
      let user = await prisma.user.findFirst({
        where: { email: dto.email, organizationId },
      });

      if (!user) {
        const tempPasswordHash = await passwordService.hashPassword(crypto.randomUUID());
        user = await prisma.user.create({
          data: {
            organizationId,
            email: dto.email,
            firstName: dto.firstName,
            lastName: dto.lastName,
            passwordHash: tempPasswordHash,
            status: 'ACTIVE',
          },
        });
      }
      targetUserId = user.id;
    } else {
      const userInOrg = await this.repository.findUserInOrganization(
        targetUserId,
        organizationId
      );
      if (!userInOrg) {
        throw new NotFoundError(
          'User not found in organization',
          ErrorCode.USER_NOT_FOUND
        );
      }
    }

    const existingEmployee = await this.repository.findByUserId(targetUserId);
    if (existingEmployee) {
      throw new ConflictError(
        'An employee profile already exists for this user',
        ErrorCode.EMPLOYEE_ALREADY_EXISTS
      );
    }

    await this.validateForeignKeys({
      organizationId,
      departmentId: dto.departmentId,
      teamId: dto.teamId,
      designationId: dto.designationId,
      managerId: dto.managerId,
    });

    const employeeCode = await this.repository.generateNextEmployeeCode(organizationId);

    const created = await this.repository.create({
      organizationId,
      userId: targetUserId,
      employeeCode,
      departmentId: dto.departmentId ?? null,
      teamId: dto.teamId ?? null,
      designationId: dto.designationId ?? null,
      managerId: dto.managerId ?? null,
      joiningDate: new Date(dto.joiningDate),
      employmentType: dto.employmentType ?? 'FULL_TIME',
      status: dto.status ?? 'ACTIVE',
    });

    logger.info('Created employee in organization', {
      organizationId,
      employeeId: created.id,
      employeeCode: created.employeeCode,
    });

    return this.mapEmployeeResponse(created);
  }

  public async updateEmployee(
    organizationId: string,
    id: string,
    dto: UpdateEmployeeDto
  ): Promise<EmployeeResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const existing = await this.repository.findByIdAndOrganization(id, organizationId);
    if (!existing) {
      throw new NotFoundError(
        'Employee not found in organization',
        ErrorCode.EMPLOYEE_NOT_FOUND
      );
    }

    await this.validateForeignKeys({
      organizationId,
      employeeId: id,
      departmentId: dto.departmentId,
      teamId: dto.teamId,
      designationId: dto.designationId,
      managerId: dto.managerId,
    });

    const updated = await this.repository.update(id, {
      ...(dto.departmentId !== undefined ? { departmentId: dto.departmentId } : {}),
      ...(dto.teamId !== undefined ? { teamId: dto.teamId } : {}),
      ...(dto.designationId !== undefined ? { designationId: dto.designationId } : {}),
      ...(dto.managerId !== undefined ? { managerId: dto.managerId } : {}),
      ...(dto.joiningDate !== undefined
        ? { joiningDate: new Date(dto.joiningDate) }
        : {}),
      ...(dto.employmentType !== undefined
        ? { employmentType: dto.employmentType }
        : {}),
      ...(dto.status !== undefined ? { status: dto.status } : {}),
    });

    logger.info('Updated employee in organization', {
      organizationId,
      employeeId: id,
    });

    return this.mapEmployeeResponse(updated);
  }

  public async deleteEmployee(
    organizationId: string,
    id: string
  ): Promise<{ deleted: boolean }> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const existing = await this.repository.findByIdAndOrganization(id, organizationId);
    if (!existing) {
      throw new NotFoundError(
        'Employee not found in organization',
        ErrorCode.EMPLOYEE_NOT_FOUND
      );
    }

    await this.repository.delete(id);

    logger.info('Deleted employee from organization', {
      organizationId,
      employeeId: id,
    });

    return { deleted: true };
  }

  public async getReportingTree(
    organizationId: string,
    employeeId: string
  ): Promise<EmployeeReportingTreeResponseDto> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);

    const allEmployees =
      await this.repository.findAllHierarchyNodesByOrganization(organizationId);
    const employeeMap = new Map<string, EmployeeWithRelations>(
      allEmployees.map((e) => [e.id, e])
    );

    const targetEmployee = employeeMap.get(employeeId);
    if (!targetEmployee) {
      throw new NotFoundError(
        'Employee not found in organization',
        ErrorCode.EMPLOYEE_NOT_FOUND
      );
    }

    const childrenByManagerId = new Map<string, EmployeeWithRelations[]>();
    for (const emp of allEmployees) {
      if (emp.managerId) {
        const list = childrenByManagerId.get(emp.managerId) ?? [];
        list.push(emp);
        childrenByManagerId.set(emp.managerId, list);
      }
    }

    const buildSubtree = (
      node: EmployeeWithRelations,
      visitedIds: Set<string>
    ): ReportingTreeNodeDto => {
      visitedIds.add(node.id);
      const children = childrenByManagerId.get(node.id) ?? [];

      return {
        id: node.id,
        employeeCode: node.employeeCode,
        firstName: node.user.firstName,
        lastName: node.user.lastName,
        email: node.user.email,
        designationTitle: node.designation?.title ?? null,
        departmentName: node.department?.name ?? null,
        teamName: node.team?.name ?? null,
        status: node.status,
        directReports: children
          .filter((child) => !visitedIds.has(child.id))
          .map((child) => buildSubtree(child, new Set(visitedIds))),
      };
    };

    const managerChain: EmployeeReportingTreeResponseDto['managerChain'] = [];
    let currentManagerId = targetEmployee.managerId;
    const seenManagers = new Set<string>([targetEmployee.id]);

    while (currentManagerId && !seenManagers.has(currentManagerId)) {
      seenManagers.add(currentManagerId);
      const managerNode = employeeMap.get(currentManagerId);
      if (!managerNode) {
        break;
      }
      managerChain.unshift({
        id: managerNode.id,
        employeeCode: managerNode.employeeCode,
        firstName: managerNode.user.firstName,
        lastName: managerNode.user.lastName,
        designationTitle: managerNode.designation?.title ?? null,
      });
      currentManagerId = managerNode.managerId;
    }

    return {
      employee: buildSubtree(targetEmployee, new Set<string>()),
      managerChain,
    };
  }

  // Module 5: Employee Skills
  public async listSkills(
    organizationId: string,
    employeeId: string
  ): Promise<EmployeeSkillResponseDto[]> {
    await this.getEmployeeById(organizationId, employeeId);
    return this.repository.listSkills(employeeId);
  }

  public async addSkill(
    organizationId: string,
    employeeId: string,
    dto: CreateEmployeeSkillDto
  ): Promise<EmployeeSkillResponseDto> {
    await this.getEmployeeById(organizationId, employeeId);

    const existing = await this.repository.findSkillByName(employeeId, dto.skillName);
    if (existing) {
      throw new ConflictError(
        `Skill '${dto.skillName}' is already added for this employee`,
        ErrorCode.SKILL_ALREADY_EXISTS
      );
    }

    return this.repository.createSkill({
      employeeId,
      skillName: dto.skillName,
      skillLevel: dto.skillLevel,
    });
  }

  public async updateSkill(
    organizationId: string,
    employeeId: string,
    skillId: string,
    dto: UpdateEmployeeSkillDto
  ): Promise<EmployeeSkillResponseDto> {
    await this.getEmployeeById(organizationId, employeeId);

    const existing = await this.repository.findSkillById(skillId, employeeId);
    if (!existing) {
      throw new NotFoundError('Employee skill not found', ErrorCode.SKILL_NOT_FOUND);
    }

    if (dto.skillName && dto.skillName !== existing.skillName) {
      const duplicate = await this.repository.findSkillByName(employeeId, dto.skillName);
      if (duplicate && duplicate.id !== skillId) {
        throw new ConflictError(
          `Skill '${dto.skillName}' is already added for this employee`,
          ErrorCode.SKILL_ALREADY_EXISTS
        );
      }
    }

    return this.repository.updateSkill(skillId, {
      ...(dto.skillName !== undefined ? { skillName: dto.skillName } : {}),
      ...(dto.skillLevel !== undefined ? { skillLevel: dto.skillLevel } : {}),
    });
  }

  public async deleteSkill(
    organizationId: string,
    employeeId: string,
    skillId: string
  ): Promise<{ deleted: boolean }> {
    await this.getEmployeeById(organizationId, employeeId);

    const existing = await this.repository.findSkillById(skillId, employeeId);
    if (!existing) {
      throw new NotFoundError('Employee skill not found', ErrorCode.SKILL_NOT_FOUND);
    }

    await this.repository.deleteSkill(skillId);
    return { deleted: true };
  }

  // Module 6: Employee Documents (with Cloudinary integration abstraction)
  public async listDocuments(
    organizationId: string,
    employeeId: string
  ): Promise<EmployeeDocumentResponseDto[]> {
    await this.getEmployeeById(organizationId, employeeId);
    return this.repository.listDocuments(employeeId);
  }

  public async uploadDocument(
    organizationId: string,
    employeeId: string,
    dto: CreateEmployeeDocumentDto
  ): Promise<EmployeeDocumentResponseDto> {
    await this.getEmployeeById(organizationId, employeeId);

    const uploadResult = await this.storage.uploadEmployeeDocument({
      organizationId,
      employeeId,
      documentType: dto.documentType,
      fileUrl: dto.fileUrl,
      fileName: dto.fileName,
      fileBase64: dto.fileBase64,
    });

    return this.repository.createDocument({
      employeeId,
      documentType: dto.documentType,
      fileUrl: uploadResult.secureUrl,
    });
  }

  public async deleteDocument(
    organizationId: string,
    employeeId: string,
    documentId: string
  ): Promise<{ deleted: boolean }> {
    await this.getEmployeeById(organizationId, employeeId);

    const existing = await this.repository.findDocumentById(documentId, employeeId);
    if (!existing) {
      throw new NotFoundError(
        'Employee document not found',
        ErrorCode.DOCUMENT_NOT_FOUND
      );
    }

    await this.storage.deleteDocument(existing.fileUrl);
    await this.repository.deleteDocument(documentId);
    return { deleted: true };
  }

  // Module 7: Employee Assets
  public async listAssets(
    organizationId: string,
    employeeId: string
  ): Promise<EmployeeAssetResponseDto[]> {
    await this.getEmployeeById(organizationId, employeeId);
    return this.repository.listAssets(employeeId);
  }

  public async assignAsset(
    organizationId: string,
    employeeId: string,
    dto: CreateEmployeeAssetDto
  ): Promise<EmployeeAssetResponseDto> {
    await this.getEmployeeById(organizationId, employeeId);

    return this.repository.createAsset({
      employeeId,
      assetName: dto.assetName,
      assetSerial: dto.assetSerial,
      assignedDate: dto.assignedDate ? new Date(dto.assignedDate) : new Date(),
    });
  }

  public async updateAsset(
    organizationId: string,
    employeeId: string,
    assetId: string,
    dto: UpdateEmployeeAssetDto
  ): Promise<EmployeeAssetResponseDto> {
    await this.getEmployeeById(organizationId, employeeId);

    const existing = await this.repository.findAssetById(assetId, employeeId);
    if (!existing) {
      throw new NotFoundError('Employee asset not found', ErrorCode.ASSET_NOT_FOUND);
    }

    return this.repository.updateAsset(assetId, {
      ...(dto.assetName !== undefined ? { assetName: dto.assetName } : {}),
      ...(dto.assetSerial !== undefined ? { assetSerial: dto.assetSerial } : {}),
      ...(dto.assignedDate !== undefined
        ? { assignedDate: new Date(dto.assignedDate) }
        : {}),
    });
  }

  public async deleteAsset(
    organizationId: string,
    employeeId: string,
    assetId: string
  ): Promise<{ deleted: boolean }> {
    await this.getEmployeeById(organizationId, employeeId);

    const existing = await this.repository.findAssetById(assetId, employeeId);
    if (!existing) {
      throw new NotFoundError('Employee asset not found', ErrorCode.ASSET_NOT_FOUND);
    }

    await this.repository.deleteAsset(assetId);
    return { deleted: true };
  }
}

export const employeesService = new EmployeesService();
