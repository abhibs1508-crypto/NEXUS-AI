export interface PermissionResponseDto {
  id: string;
  name: string;
  module: string;
  action: string;
  description: string | null;
}

export interface RoleResponseDto {
  id: string;
  organizationId: string;
  name: string;
  description: string | null;
  isSystem: boolean;
  permissions: PermissionResponseDto[];
  assignedUsersCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateRoleDto {
  name: string;
  description?: string;
  permissions?: string[];
}

export interface UpdateRoleDto {
  name?: string;
  description?: string | null;
}

export interface AssignPermissionsToRoleDto {
  permissions: string[];
}
