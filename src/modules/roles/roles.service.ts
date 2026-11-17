import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { logger } from '../../core/logger/logger';
import { SystemRole } from '../../core/rbac/rbac.constants';
import {
  RolesRepository,
  rolesRepository,
  RoleWithPermissionsAndCounts,
} from './roles.repository';
import {
  AssignPermissionsToRoleDto,
  CreateRoleDto,
  PermissionResponseDto,
  RoleResponseDto,
  UpdateRoleDto,
} from './roles.types';

export class RolesService {
  constructor(private readonly repository: RolesRepository = rolesRepository) {}

  private mapRoleResponse(role: RoleWithPermissionsAndCounts): RoleResponseDto {
    const permissions: PermissionResponseDto[] = role.rolePermissions.map((rp) => ({
      id: rp.permission.id,
      name: rp.permission.name,
      module: rp.permission.module,
      action: rp.permission.action,
      description: rp.permission.description,
    }));

    return {
      id: role.id,
      organizationId: role.organizationId,
      name: role.name,
      description: role.description,
      isSystem: role.isSystem,
      permissions,
      assignedUsersCount: role._count.userRoles,
      createdAt: role.createdAt,
      updatedAt: role.updatedAt,
    };
  }

  private async resolvePermissionIds(permissionNames: string[]): Promise<string[]> {
    const uniqueNames = Array.from(new Set(permissionNames));
    if (uniqueNames.length === 0) {
      return [];
    }

    const foundPermissions = await this.repository.findPermissionsByNames(uniqueNames);
    if (foundPermissions.length !== uniqueNames.length) {
      const foundSet = new Set(foundPermissions.map((p) => p.name));
      const missing = uniqueNames.filter((name) => !foundSet.has(name));
      throw new BadRequestError(
        `Unknown permission(s): ${missing.join(', ')}`,
        ErrorCode.PERMISSION_NOT_FOUND
      );
    }

    return foundPermissions.map((p) => p.id);
  }

  public async listRoles(organizationId: string): Promise<RoleResponseDto[]> {
    const roles = await this.repository.findAllByOrganization(organizationId);
    return roles.map((role) => this.mapRoleResponse(role));
  }

  public async getRoleById(
    organizationId: string,
    roleId: string
  ): Promise<RoleResponseDto> {
    const role = await this.repository.findByIdAndOrganization(roleId, organizationId);
    if (!role) {
      throw new NotFoundError('Role not found in organization', ErrorCode.ROLE_NOT_FOUND);
    }

    return this.mapRoleResponse(role);
  }

  public async listAllPermissions(): Promise<PermissionResponseDto[]> {
    const permissions = await this.repository.findAllPermissions();
    return permissions.map((p) => ({
      id: p.id,
      name: p.name,
      module: p.module,
      action: p.action,
      description: p.description,
    }));
  }

  public async createRole(
    organizationId: string,
    dto: CreateRoleDto
  ): Promise<RoleResponseDto> {
    const normalizedName = dto.name.trim().toUpperCase().replace(/\s+/g, '_');

    const existing = await this.repository.findByNameAndOrganization(
      normalizedName,
      organizationId
    );
    if (existing) {
      throw new ConflictError(
        `Role '${normalizedName}' already exists in this organization`,
        ErrorCode.ROLE_ALREADY_EXISTS
      );
    }

    const permissionIds = await this.resolvePermissionIds(dto.permissions ?? []);

    const createdRole = await this.repository.createRole({
      organizationId,
      name: normalizedName,
      description: dto.description,
      permissionIds,
    });

    logger.info('Created custom role in organization', {
      organizationId,
      roleId: createdRole.id,
      roleName: createdRole.name,
    });

    return this.mapRoleResponse(createdRole);
  }

  public async updateRole(
    organizationId: string,
    roleId: string,
    dto: UpdateRoleDto
  ): Promise<RoleResponseDto> {
    const existing = await this.repository.findByIdAndOrganization(
      roleId,
      organizationId
    );
    if (!existing) {
      throw new NotFoundError('Role not found in organization', ErrorCode.ROLE_NOT_FOUND);
    }

    let normalizedName: string | undefined;
    if (dto.name !== undefined) {
      normalizedName = dto.name.trim().toUpperCase().replace(/\s+/g, '_');

      if (existing.isSystem && normalizedName !== existing.name) {
        throw new ForbiddenError(
          'System role names cannot be modified',
          ErrorCode.SYSTEM_ROLE_IMMUTABLE
        );
      }

      if (normalizedName !== existing.name) {
        const duplicate = await this.repository.findByNameAndOrganization(
          normalizedName,
          organizationId
        );
        if (duplicate) {
          throw new ConflictError(
            `Role '${normalizedName}' already exists in this organization`,
            ErrorCode.ROLE_ALREADY_EXISTS
          );
        }
      }
    }

    const updated = await this.repository.updateRole(roleId, {
      ...(normalizedName !== undefined ? { name: normalizedName } : {}),
      ...(dto.description !== undefined ? { description: dto.description } : {}),
    });

    logger.info('Updated role in organization', {
      organizationId,
      roleId,
    });

    return this.mapRoleResponse(updated);
  }

  public async deleteRole(
    organizationId: string,
    roleId: string
  ): Promise<{ deleted: boolean }> {
    const existing = await this.repository.findByIdAndOrganization(
      roleId,
      organizationId
    );
    if (!existing) {
      throw new NotFoundError('Role not found in organization', ErrorCode.ROLE_NOT_FOUND);
    }

    if (existing.isSystem) {
      throw new ForbiddenError(
        'Built-in system roles cannot be deleted',
        ErrorCode.SYSTEM_ROLE_IMMUTABLE
      );
    }

    await this.repository.deleteRole(roleId);

    logger.info('Deleted custom role from organization', {
      organizationId,
      roleId,
      roleName: existing.name,
    });

    return { deleted: true };
  }

  public async assignPermissionsToRole(
    organizationId: string,
    roleId: string,
    dto: AssignPermissionsToRoleDto
  ): Promise<RoleResponseDto> {
    const existing = await this.repository.findByIdAndOrganization(
      roleId,
      organizationId
    );
    if (!existing) {
      throw new NotFoundError('Role not found in organization', ErrorCode.ROLE_NOT_FOUND);
    }

    if (
      existing.name === SystemRole.SUPER_ADMIN ||
      existing.name === SystemRole.ORGANIZATION_OWNER
    ) {
      throw new ForbiddenError(
        `Permissions for '${existing.name}' are protected and cannot be restricted`,
        ErrorCode.SYSTEM_ROLE_IMMUTABLE
      );
    }

    const permissionIds = await this.resolvePermissionIds(dto.permissions);

    const updatedRole = await this.repository.setRolePermissions(roleId, permissionIds);

    logger.info('Assigned permissions to role', {
      organizationId,
      roleId,
      roleName: existing.name,
      permissionsCount: permissionIds.length,
    });

    return this.mapRoleResponse(updatedRole);
  }
}

export const rolesService = new RolesService();
