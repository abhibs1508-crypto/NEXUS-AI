export type TeamStatus = 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';

export interface TeamResponseDto {
  id: string;
  organizationId: string;
  departmentId: string;
  name: string;
  description: string | null;
  teamLeadId: string | null;
  status: string;
  department?: {
    id: string;
    name: string;
  };
  counts?: {
    employees: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateTeamDto {
  departmentId: string;
  name: string;
  description?: string;
  teamLeadId?: string | null;
  status?: TeamStatus;
}

export interface UpdateTeamDto {
  departmentId?: string;
  name?: string;
  description?: string | null;
  teamLeadId?: string | null;
  status?: TeamStatus;
}

export interface ListTeamsQueryDto {
  page?: number;
  limit?: number;
  search?: string;
  departmentId?: string;
  status?: TeamStatus;
  sortBy?: 'name' | 'createdAt' | 'updatedAt';
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedTeamsResponseDto {
  items: TeamResponseDto[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
