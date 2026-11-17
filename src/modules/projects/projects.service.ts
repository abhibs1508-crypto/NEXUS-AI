import { ProjectHealth } from '@prisma/client';
import { AppError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { ProjectsRepository, projectsRepository } from './projects.repository';
import {
  AddProjectMemberInput,
  AddProjectMilestoneInput,
  CreateProjectInput,
  DeliveryDashboardDto,
  ListProjectsQuery,
  ProjectDashboardDto,
  ProjectDto,
  ProjectHealthAssessment,
  UpdateProjectInput,
} from './projects.types';

export class ProjectsService {
  constructor(private readonly repository: ProjectsRepository = projectsRepository) {}

  public async createProject(organizationId: string, input: CreateProjectInput) {
    const existing = await this.repository.findByCode(organizationId, input.code);
    if (existing) {
      throw AppError.conflict(
        ErrorCode.PROJECT_CODE_ALREADY_EXISTS,
        `Project with code '${input.code}' already exists`
      );
    }

    const created = await this.repository.create(organizationId, input);

    await auditService.record({
      organizationId,
      action: 'PROJECT_CREATED',
      resource: 'projects',
      resourceId: created.id,
      newValue: {
        code: created.code,
        name: created.name,
        budget: created.budget,
        status: created.status,
      },
    });

    return created;
  }

  public async getProjectById(organizationId: string, id: string) {
    const project = await this.repository.findById(organizationId, id);
    if (!project) {
      throw AppError.notFound(ErrorCode.PROJECT_NOT_FOUND, `Project with id '${id}' not found`);
    }
    return project;
  }

  public async listProjects(organizationId: string, query: ListProjectsQuery) {
    return this.repository.list(organizationId, query);
  }

  public async updateProject(organizationId: string, id: string, input: UpdateProjectInput) {
    const existing = await this.repository.findById(organizationId, id);
    if (!existing) {
      throw AppError.notFound(ErrorCode.PROJECT_NOT_FOUND, `Project with id '${id}' not found`);
    }

    if (input.code && input.code !== existing.code) {
      const duplicate = await this.repository.findByCode(organizationId, input.code);
      if (duplicate && duplicate.id !== id) {
        throw AppError.conflict(
          ErrorCode.PROJECT_CODE_ALREADY_EXISTS,
          `Project with code '${input.code}' already exists`
        );
      }
    }

    const isMarkingCompleted =
      input.status === 'COMPLETED' && existing.status !== 'COMPLETED';

    const updated = await this.repository.update(organizationId, id, {
      ...input,
      ...(isMarkingCompleted && !input.actualEndDate ? { actualEndDate: new Date() } : {}),
      ...(isMarkingCompleted && input.completionPercentage === undefined
        ? { completionPercentage: 100 }
        : {}),
    });

    await auditService.record({
      organizationId,
      action: isMarkingCompleted ? 'PROJECT_COMPLETED' : 'PROJECT_UPDATED',
      resource: 'projects',
      resourceId: id,
      oldValue: {
        status: existing.status,
        health: existing.health,
        completionPercentage: existing.completionPercentage,
      },
      newValue: {
        status: updated.status,
        health: updated.health,
        completionPercentage: updated.completionPercentage,
      },
    });

    return updated;
  }

  public async addMember(
    organizationId: string,
    projectId: string,
    input: AddProjectMemberInput
  ) {
    const project = await this.repository.findById(organizationId, projectId);
    if (!project) {
      throw AppError.notFound(ErrorCode.PROJECT_NOT_FOUND, `Project with id '${projectId}' not found`);
    }

    const existingMember = await this.repository.findMember(projectId, input.employeeId);
    if (existingMember) {
      throw AppError.conflict(
        ErrorCode.PROJECT_MEMBER_ALREADY_EXISTS,
        `Employee is already assigned to this project`
      );
    }

    const member = await this.repository.addMember(projectId, input);

    await auditService.record({
      organizationId,
      action: 'MEMBER_ASSIGNED',
      resource: 'project_members',
      resourceId: member.id,
      newValue: {
        projectId,
        employeeId: input.employeeId,
        role: input.role,
        allocationPercentage: member.allocationPercentage,
      },
    });

    return member;
  }

  public async addMilestone(
    organizationId: string,
    projectId: string,
    input: AddProjectMilestoneInput
  ) {
    const project = await this.repository.findById(organizationId, projectId);
    if (!project) {
      throw AppError.notFound(ErrorCode.PROJECT_NOT_FOUND, `Project with id '${projectId}' not found`);
    }

    const milestone = await this.repository.addMilestone(projectId, input);

    // Re-evaluate project health after milestone addition
    await this.calculateProjectHealth(organizationId, projectId);

    return milestone;
  }

  /**
   * PROJECT HEALTH ENGINE
   * Evaluates Task Completion, Milestone Completion, Budget Variance, and Schedule Variance
   * to determine real-time Project Health: GREEN | AMBER | RED
   */
  public async calculateProjectHealth(
    organizationId: string,
    projectId: string
  ): Promise<ProjectHealthAssessment> {
    const metrics = await this.repository.getHealthMetrics(projectId);
    if (!metrics.project) {
      throw AppError.notFound(ErrorCode.PROJECT_NOT_FOUND, `Project with id '${projectId}' not found`);
    }

    const { project, tasks, milestones, budget } = metrics;
    const now = new Date();
    const startDate = new Date(project.startDate);
    const endDate = new Date(project.endDate);

    // 1. Task Completion
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.status === 'COMPLETED').length;
    const taskCompletionPercentage =
      totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : project.completionPercentage;

    const blockedCriticalTasksCount = tasks.filter(
      (t) => t.status === 'BLOCKED' && (t.priority === 'CRITICAL' || t.priority === 'HIGH')
    ).length;

    // 2. Milestone Completion
    const totalMilestones = milestones.length;
    let completedWeight = 0;
    let totalWeight = 0;
    milestones.forEach((m) => {
      totalWeight += m.weight;
      if (m.status === 'COMPLETED') {
        completedWeight += m.weight;
      }
    });
    const milestoneCompletionPercentage =
      totalWeight > 0 ? Math.round((completedWeight / totalWeight) * 100) : taskCompletionPercentage;

    // 3. Schedule Variance
    const totalDays = Math.max(1, Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 3600 * 24)));
    const elapsedDays = Math.max(0, Math.ceil((now.getTime() - startDate.getTime()) / (1000 * 3600 * 24)));
    const expectedProgress = Math.min(100, Math.max(0, Math.round((elapsedDays / totalDays) * 100)));
    const scheduleVariancePercentage = taskCompletionPercentage - expectedProgress;
    const isOverdue = now > endDate && project.completionPercentage < 100;

    // 4. Budget Variance
    const plannedBudget = budget?.plannedBudget ?? project.budget ?? 0;
    const actualCost = budget?.actualCost ?? 0;
    const budgetVariancePercentage =
      plannedBudget > 0
        ? Math.round(((actualCost - plannedBudget) / plannedBudget) * 100)
        : 0;

    // Health Scoring Matrix (0 - 100)
    // 30% Task & Milestone Progress, 40% Schedule adherence, 30% Budget adherence
    const progressScore = (taskCompletionPercentage * 0.5 + milestoneCompletionPercentage * 0.5);
    const scheduleScore = Math.max(0, Math.min(100, 100 + scheduleVariancePercentage));
    const budgetScore =
      budgetVariancePercentage <= 0
        ? 100
        : Math.max(0, 100 - budgetVariancePercentage * 2);

    let compositeScore = Math.round(
      progressScore * 0.3 + scheduleScore * 0.4 + budgetScore * 0.3
    );

    // Apply penalties for critical blockers or overdue delivery
    if (blockedCriticalTasksCount > 0) {
      compositeScore -= blockedCriticalTasksCount * 15;
    }
    if (isOverdue) {
      compositeScore -= 30;
    }
    compositeScore = Math.max(0, Math.min(100, compositeScore));

    let health: ProjectHealth;
    if (
      isOverdue ||
      budgetVariancePercentage > 25 ||
      scheduleVariancePercentage < -30 ||
      compositeScore < 45
    ) {
      health = 'RED';
    } else if (
      budgetVariancePercentage > 10 ||
      scheduleVariancePercentage < -15 ||
      blockedCriticalTasksCount > 0 ||
      compositeScore < 75
    ) {
      health = 'AMBER';
    } else {
      health = 'GREEN';
    }

    // Persist calculated health and completion percentage to database
    await this.repository.update(organizationId, projectId, {
      health,
      completionPercentage: taskCompletionPercentage,
    });

    return {
      health,
      score: compositeScore,
      taskCompletionPercentage,
      milestoneCompletionPercentage,
      budgetVariancePercentage,
      scheduleVariancePercentage,
      isOverdue,
      blockedCriticalTasksCount,
      details: {
        totalTasks,
        completedTasks,
        totalMilestones,
        completedMilestones: milestones.filter((m) => m.status === 'COMPLETED').length,
        plannedBudget,
        actualCost,
        plannedDays: totalDays,
        elapsedDays,
      },
    };
  }

  public async getDeliveryDashboard(organizationId: string): Promise<DeliveryDashboardDto> {
    const rawProjects = await this.repository.getAllForDeliveryDashboard(organizationId);
    const now = new Date();

    let activeProjects = 0;
    let delayedProjects = 0;
    let atRiskProjects = 0;
    let onTrackProjects = 0;
    let greenCount = 0;
    let amberCount = 0;
    let redCount = 0;

    const mapped = rawProjects.map((p) => {
      const isDelayed = now > new Date(p.endDate) && p.status !== 'COMPLETED' && p.status !== 'CANCELLED';
      if (p.status === 'ACTIVE') activeProjects++;
      if (isDelayed) delayedProjects++;
      if (p.health === 'RED' || p.health === 'AMBER') atRiskProjects++;
      if (p.health === 'GREEN' && (p.status === 'ACTIVE' || p.status === 'PLANNED')) onTrackProjects++;

      if (p.health === 'GREEN') greenCount++;
      if (p.health === 'AMBER') amberCount++;
      if (p.health === 'RED') redCount++;

      return {
        id: p.id,
        code: p.code,
        name: p.name,
        status: p.status,
        health: p.health,
        completionPercentage: p.completionPercentage,
        startDate: p.startDate,
        endDate: p.endDate,
        budget: p.budget,
        clientName: p.client?.name ?? null,
        projectManagerName: p.projectManager
          ? `${p.projectManager.user.firstName} ${p.projectManager.user.lastName}`
          : null,
      };
    });

    return {
      totalProjects: rawProjects.length,
      activeProjects,
      delayedProjects,
      atRiskProjects,
      onTrackProjects,
      healthBreakdown: {
        green: greenCount,
        amber: amberCount,
        red: redCount,
      },
      projects: mapped,
    };
  }

  public async getProjectDashboard(
    organizationId: string,
    projectId: string
  ): Promise<ProjectDashboardDto> {
    const project = await this.repository.findById(organizationId, projectId);
    if (!project) {
      throw AppError.notFound(ErrorCode.PROJECT_NOT_FOUND, `Project with id '${projectId}' not found`);
    }

    const healthAssessment = await this.calculateProjectHealth(organizationId, projectId);

    const plannedBudget = project.budgetDetails?.plannedBudget ?? project.budget ?? 0;
    const actualCost = project.budgetDetails?.actualCost ?? 0;
    const remainingBudget = Math.max(0, plannedBudget - actualCost);

    const milestones = project.milestones ?? [];
    const completedMilestones = milestones.filter((m) => m.status === 'COMPLETED').length;
    const pendingMilestones = milestones.filter((m) => m.status !== 'COMPLETED').length;
    const delayedMilestones = milestones.filter(
      (m) => m.status !== 'COMPLETED' && new Date() > new Date(m.targetDate)
    ).length;

    return {
      project: project as unknown as ProjectDto,
      completionPercentage: project.completionPercentage,
      budgetUsed: actualCost,
      plannedBudget,
      remainingBudget,
      tasksCompleted: healthAssessment.details.completedTasks,
      totalTasks: healthAssessment.details.totalTasks,
      openRisks: healthAssessment.blockedCriticalTasksCount + (healthAssessment.isOverdue ? 1 : 0),
      milestoneStatus: {
        total: milestones.length,
        completed: completedMilestones,
        pending: pendingMilestones,
        delayed: delayedMilestones,
      },
      healthAssessment,
    };
  }
}

export const projectsService = new ProjectsService();
