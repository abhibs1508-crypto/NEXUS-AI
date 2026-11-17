export type DepartmentStatus = 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';

export interface DepartmentResponseDto {
  id: string;
  organizationId: string;
  parentDepartmentId: string | null;
  name: string;
  description: string | null;
  status: string;
  parentDepartment?: {
    id: string;
    name: string;
  } | null;
  subDepartments?: {
    id: string;
    name: string;
    status: string;
  }[];
  counts?: {
    teams: number;
    employees: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateDepartmentDto {
  name: string;
  description?: string;
  parentDepartmentId?: string | null;
  status?: DepartmentStatus;
}

export interface UpdateDepartmentDto {
  name?: string;
  description?: string | null;
  parentDepartmentId?: string | null;
  status?: DepartmentStatus;
}

export interface ListDepartmentsQueryDto {
  page?: number;
  limit?: number;
  search?: string;
  status?: DepartmentStatus;
  parentDepartmentId?: string;
  sortBy?: 'name' | 'createdAt' | 'updatedAt';
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedDepartmentsResponseDto {
  items: DepartmentResponseDto[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
