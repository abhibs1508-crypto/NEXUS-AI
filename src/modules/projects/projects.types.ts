import { ProjectHealth, ProjectStatus } from '@prisma/client';

export interface ProjectDto {
  id: string;
  organizationId: string;
  clientId: string | null;
  name: string;
  code: string;
  description: string | null;
  budget: number;
  startDate: Date;
  endDate: Date;
  actualEndDate: Date | null;
  projectManagerId: string | null;
  status: ProjectStatus;
  health: ProjectHealth;
  completionPercentage: number;
  createdAt: Date;
  updatedAt: Date;
  client?: { id: string; name: string } | null;
  projectManager?: {
    id: string;
    employeeCode: string;
    user: { firstName: string; lastName: string; email: string };
  } | null;
  members?: ProjectMemberDto[];
  milestones?: ProjectMilestoneDto[];
}

export interface ProjectMemberDto {
  id: string;
  projectId: string;
  employeeId: string;
  role: string;
  allocationPercentage: number;
  startDate: Date;
  endDate: Date | null;
  createdAt: Date;
  employee?: {
    id: string;
    employeeCode: string;
    user: { firstName: string; lastName: string; email: string };
    designation?: { title: string } | null;
  };
}

export interface ProjectMilestoneDto {
  id: string;
  projectId: string;
  title: string;
  description: string | null;
  targetDate: Date;
  completionDate: Date | null;
  status: string;
  weight: number;
  createdAt: Date;
}

export interface CreateProjectInput {
  clientId?: string;
  name: string;
  code: string;
  description?: string;
  budget?: number;
  startDate: string | Date;
  endDate: string | Date;
  projectManagerId?: string;
  status?: ProjectStatus;
}

export interface UpdateProjectInput {
  clientId?: string | null;
  name?: string;
  code?: string;
  description?: string;
  budget?: number;
  startDate?: string | Date;
  endDate?: string | Date;
  actualEndDate?: string | Date | null;
  projectManagerId?: string | null;
  status?: ProjectStatus;
  health?: ProjectHealth;
  completionPercentage?: number;
}

export interface AddProjectMemberInput {
  employeeId: string;
  role: string;
  allocationPercentage?: number;
  startDate: string | Date;
  endDate?: string | Date;
}

export interface AddProjectMilestoneInput {
  title: string;
  description?: string;
  targetDate: string | Date;
  status?: string;
  weight?: number;
}

export interface ListProjectsQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: ProjectStatus;
  health?: ProjectHealth;
  clientId?: string;
  projectManagerId?: string;
}

export interface ProjectHealthAssessment {
  health: ProjectHealth;
  score: number; // 0 to 100
  taskCompletionPercentage: number;
  milestoneCompletionPercentage: number;
  budgetVariancePercentage: number;
  scheduleVariancePercentage: number;
  isOverdue: boolean;
  blockedCriticalTasksCount: number;
  details: {
    totalTasks: number;
    completedTasks: number;
    totalMilestones: number;
    completedMilestones: number;
    plannedBudget: number;
    actualCost: number;
    plannedDays: number;
    elapsedDays: number;
  };
}

export interface DeliveryDashboardDto {
  totalProjects: number;
  activeProjects: number;
  delayedProjects: number;
  atRiskProjects: number;
  onTrackProjects: number;
  healthBreakdown: {
    green: number;
    amber: number;
    red: number;
  };
  projects: Array<{
    id: string;
    code: string;
    name: string;
    status: ProjectStatus;
    health: ProjectHealth;
    completionPercentage: number;
    startDate: Date;
    endDate: Date;
    budget: number;
    clientName: string | null;
    projectManagerName: string | null;
  }>;
}

export interface ProjectDashboardDto {
  project: ProjectDto;
  completionPercentage: number;
  budgetUsed: number;
  plannedBudget: number;
  remainingBudget: number;
  tasksCompleted: number;
  totalTasks: number;
  openRisks: number;
  milestoneStatus: {
    total: number;
    completed: number;
    pending: number;
    delayed: number;
  };
  healthAssessment: ProjectHealthAssessment;
}
