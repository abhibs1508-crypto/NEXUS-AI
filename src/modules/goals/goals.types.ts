export type GoalType = 'INDIVIDUAL' | 'TEAM' | 'DEPARTMENT' | 'ORGANIZATION';
export type GoalStatus = 'DRAFT' | 'ACTIVE' | 'ON_TRACK' | 'AT_RISK' | 'COMPLETED' | 'CANCELLED';

export interface CreateGoalDto {
  employeeId: string;
  departmentId?: string;
  teamId?: string;
  title: string;
  description?: string;
  goalType?: GoalType;
  targetValue: number;
  currentValue?: number;
  startDate: string;
  dueDate: string;
}

export interface UpdateGoalDto {
  title?: string;
  description?: string;
  targetValue?: number;
  currentValue?: number;
  status?: GoalStatus;
  dueDate?: string;
}

export interface UpdateGoalProgressDto {
  currentValue?: number;
  progressPercentage?: number;
  comment: string;
}

export interface ListGoalsQueryDto {
  employeeId?: string;
  departmentId?: string;
  teamId?: string;
  goalType?: GoalType;
  status?: GoalStatus;
  page?: number;
  limit?: number;
}

export interface GoalUpdateResponseDto {
  id: string;
  goalId: string;
  employeeId: string;
  comment: string;
  progressPercentage: number;
  createdAt: Date;
}

export interface GoalResponseDto {
  id: string;
  organizationId: string;
  employeeId: string;
  employeeCode?: string;
  employeeName?: string;
  departmentId?: string | null;
  departmentName?: string;
  teamId?: string | null;
  teamName?: string;
  title: string;
  description?: string | null;
  goalType: string;
  targetValue: number;
  currentValue: number;
  progressPercentage: number;
  status: string;
  startDate: Date;
  dueDate: Date;
  createdAt: Date;
  updatedAt: Date;
  updates?: GoalUpdateResponseDto[];
}

export interface PaginatedGoalsResponseDto {
  items: GoalResponseDto[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
