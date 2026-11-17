export type UserAccountStatus = 'ACTIVE' | 'INVITED' | 'SUSPENDED' | 'DEACTIVATED';

export interface UserResponseDto {
  id: string;
  organizationId: string;
  email: string;
  firstName: string;
  lastName: string;
  status: UserAccountStatus;
  roles: {
    id: string;
    name: string;
  }[];
  permissions: string[];
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface InviteUserDto {
  email: string;
  firstName: string;
  lastName: string;
  roles?: string[];
}

export interface InviteUserResponseDto {
  user: UserResponseDto;
  inviteExpiresAt: Date;
  inviteToken?: string;
}

export interface CreateUserDto {
  email: string;
  firstName: string;
  lastName: string;
  password: string;
  roles?: string[];
}

export interface UpdateUserDto {
  firstName?: string;
  lastName?: string;
  status?: UserAccountStatus;
}

export interface AssignUserRolesDto {
  roles: string[];
}

export interface ListUsersQueryDto {
  page?: number;
  limit?: number;
  status?: UserAccountStatus;
  search?: string;
}

export interface PaginatedUsersResponseDto {
  items: UserResponseDto[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
