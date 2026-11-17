export interface CreateObjectiveDto {
  employeeId: string;
  title: string;
  description?: string;
  quarter: number;
  year: number;
  keyResults?: Array<{
    title: string;
    targetValue: number;
    currentValue?: number;
  }>;
}

export interface CreateKeyResultDto {
  title: string;
  targetValue: number;
  currentValue?: number;
}

export interface UpdateKeyResultDto {
  currentValue: number;
  status?: 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
}

export interface ListObjectivesQueryDto {
  employeeId?: string;
  quarter?: number;
  year?: number;
  status?: string;
  page?: number;
  limit?: number;
}

export interface KeyResultResponseDto {
  id: string;
  objectiveId: string;
  title: string;
  targetValue: number;
  currentValue: number;
  progressPercentage: number;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ObjectiveResponseDto {
  id: string;
  organizationId: string;
  employeeId: string;
  employeeCode?: string;
  employeeName?: string;
  title: string;
  description?: string | null;
  quarter: number;
  year: number;
  status: string;
  progressPercentage: number;
  createdAt: Date;
  updatedAt: Date;
  keyResults: KeyResultResponseDto[];
}

export interface PaginatedObjectivesResponseDto {
  items: ObjectiveResponseDto[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
