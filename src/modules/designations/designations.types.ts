export interface DesignationResponseDto {
  id: string;
  organizationId: string;
  title: string;
  level: number;
  description: string | null;
  counts?: {
    employees: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateDesignationDto {
  title: string;
  level?: number;
  description?: string;
}

export interface UpdateDesignationDto {
  title?: string;
  level?: number;
  description?: string | null;
}

export interface ListDesignationsQueryDto {
  page?: number;
  limit?: number;
  search?: string;
  level?: number;
  sortBy?: 'title' | 'level' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedDesignationsResponseDto {
  items: DesignationResponseDto[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
