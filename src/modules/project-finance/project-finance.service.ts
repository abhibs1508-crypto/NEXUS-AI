import { AppError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { projectsRepository } from '../projects/projects.repository';
import {
  ProjectFinanceRepository,
  projectFinanceRepository,
} from './project-finance.repository';
import {
  CreateProjectExpenseInput,
  CreateProjectRevenueInput,
  FinancialDashboardDto,
  ProjectExpenseDto,
  ProjectProfitabilityDto,
  ProjectRevenueDto,
  UpdateProjectBudgetInput,
} from './project-finance.types';

export class ProjectFinanceService {
  constructor(private readonly repository: ProjectFinanceRepository = projectFinanceRepository) {}

  public async addExpense(organizationId: string, input: CreateProjectExpenseInput) {
    const project = await projectsRepository.findById(organizationId, input.projectId);
    if (!project) {
      throw AppError.notFound(
        ErrorCode.PROJECT_NOT_FOUND,
        `Project with id '${input.projectId}' not found`
      );
    }

    const expense = await this.repository.createExpense(input);

    await auditService.record({
      organizationId,
      action: 'EXPENSE_ADDED',
      resource: 'project_expenses',
      resourceId: expense.id,
      newValue: {
        projectId: input.projectId,
        category: expense.category,
        amount: expense.amount,
        expenseDate: expense.expenseDate,
      },
    });

    return expense;
  }

  public async recordRevenue(organizationId: string, input: CreateProjectRevenueInput) {
    const project = await projectsRepository.findById(organizationId, input.projectId);
    if (!project) {
      throw AppError.notFound(
        ErrorCode.PROJECT_NOT_FOUND,
        `Project with id '${input.projectId}' not found`
      );
    }

    const revenue = await this.repository.createRevenue(input);

    await auditService.record({
      organizationId,
      action: 'REVENUE_RECORDED',
      resource: 'project_revenue',
      resourceId: revenue.id,
      newValue: {
        projectId: input.projectId,
        invoiceAmount: revenue.invoiceAmount,
        receivedAmount: revenue.receivedAmount,
        pendingAmount: revenue.pendingAmount,
      },
    });

    return revenue;
  }

  public async updateBudget(
    organizationId: string,
    projectId: string,
    input: UpdateProjectBudgetInput
  ) {
    const project = await projectsRepository.findById(organizationId, projectId);
    if (!project) {
      throw AppError.notFound(ErrorCode.PROJECT_NOT_FOUND, `Project with id '${projectId}' not found`);
    }

    const updated = await this.repository.updateBudget(projectId, input);

    // Also update project's main budget field
    await projectsRepository.update(organizationId, projectId, {
      budget: input.plannedBudget,
    });

    await auditService.record({
      organizationId,
      action: 'BUDGET_UPDATED',
      resource: 'project_budgets',
      resourceId: updated.id,
      newValue: {
        projectId,
        plannedBudget: updated.plannedBudget,
        remainingBudget: updated.remainingBudget,
      },
    });

    return updated;
  }

  /**
   * Calculates Project Profitability using Project Cost Engine, Profitability Engine & Burn Rate Engine
   */
  public async getProjectProfitabilities(
    organizationId: string,
    projectId?: string
  ): Promise<ProjectProfitabilityDto[]> {
    const rawProjects = await this.repository.getProjectFinancialDetails(
      organizationId,
      projectId
    );
    const now = new Date();

    return rawProjects.map((p) => {
      // 1. PROJECT COST ENGINE
      // Labor cost calculated from logged timesheet entries and employee CTC
      let laborCost = 0;
      for (const entry of p.timesheetEntries) {
        const emp = entry.timesheet.employee;
        const ctc = emp.employeeSalaries[0]?.annualCTC ?? 65000;
        // 2080 working hours/year (40 hrs/wk * 52 wks)
        const hourlyRate = ctc / 2080;
        laborCost += entry.hoursWorked * hourlyRate;
      }
      laborCost = Math.round(laborCost * 100) / 100;

      // Direct project expenses
      const expensesCost = Math.round(
        p.expenses.reduce((sum, e) => sum + e.amount, 0) * 100
      ) / 100;

      // Standard 15% operational overhead on labor cost
      const overheadCost = Math.round(laborCost * 0.15 * 100) / 100;

      const totalCost = Math.round((laborCost + expensesCost + overheadCost) * 100) / 100;

      // 2. PROJECT PROFITABILITY ENGINE
      // Revenue from recorded project invoices
      const revenue = Math.round(
        p.revenues.reduce((sum, r) => sum + r.invoiceAmount, 0) * 100
      ) / 100;
      const receivedRevenue = Math.round(
        p.revenues.reduce((sum, r) => sum + r.receivedAmount, 0) * 100
      ) / 100;
      const pendingRevenue = Math.round(
        p.revenues.reduce((sum, r) => sum + r.pendingAmount, 0) * 100
      ) / 100;

      const profit = Math.round((revenue - totalCost) * 100) / 100;
      const profitMarginPercentage =
        revenue > 0 ? Math.round((profit / revenue) * 100) : profit >= 0 ? 0 : -100;
      const isProfitable = profit > 0;

      // 3. BURN RATE ENGINE
      const startDate = new Date(p.startDate);
      const endDate = new Date(p.endDate);
      const elapsedDays = Math.max(
        1,
        Math.ceil((now.getTime() - startDate.getTime()) / (1000 * 3600 * 24))
      );
      const burnRateDaily = Math.round((totalCost / elapsedDays) * 100) / 100;
      const burnRateMonthly = Math.round(burnRateDaily * 30 * 100) / 100;

      const plannedBudget = p.budgetDetails?.plannedBudget ?? p.budget ?? 0;
      const remainingBudget = Math.max(0, Math.round((plannedBudget - totalCost) * 100) / 100);
      const budgetUtilizationPercentage =
        plannedBudget > 0 ? Math.round((totalCost / plannedBudget) * 100) : 0;

      const remainingDays = Math.max(
        0,
        Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 3600 * 24))
      );
      const forecastFinalCost = Math.round((totalCost + remainingDays * burnRateDaily) * 100) / 100;
      const forecastOverrun = Math.max(0, Math.round((forecastFinalCost - plannedBudget) * 100) / 100);

      return {
        projectId: p.id,
        projectCode: p.code,
        projectName: p.name,
        clientName: p.client?.name ?? null,
        revenue,
        receivedRevenue,
        pendingRevenue,
        costBreakdown: {
          laborCost,
          expensesCost,
          overheadCost,
          totalCost,
        },
        profit,
        profitMarginPercentage,
        isProfitable,
        budgetStatus: {
          plannedBudget,
          remainingBudget,
          budgetUtilizationPercentage,
          burnRateDaily,
          burnRateMonthly,
          forecastOverrun,
        },
      };
    });
  }

  public async getFinancialDashboard(
    organizationId: string
  ): Promise<FinancialDashboardDto> {
    const profitabilities = await this.getProjectProfitabilities(organizationId);
    const [recentExpenses, recentRevenues] = await Promise.all([
      this.repository.getRecentExpenses(organizationId),
      this.repository.getRecentRevenues(organizationId),
    ]);

    let totalRevenue = 0;
    let totalReceivedRevenue = 0;
    let totalPendingRevenue = 0;
    let totalCost = 0;
    let totalPlannedBudget = 0;
    let totalRemainingBudget = 0;

    for (const p of profitabilities) {
      totalRevenue += p.revenue;
      totalReceivedRevenue += p.receivedRevenue;
      totalPendingRevenue += p.pendingRevenue;
      totalCost += p.costBreakdown.totalCost;
      totalPlannedBudget += p.budgetStatus.plannedBudget;
      totalRemainingBudget += p.budgetStatus.remainingBudget;
    }

    const totalProfit = Math.round((totalRevenue - totalCost) * 100) / 100;
    const overallMargin =
      totalRevenue > 0 ? Math.round((totalProfit / totalRevenue) * 100) : 0;

    return {
      organizationSummary: {
        totalRevenue: Math.round(totalRevenue * 100) / 100,
        totalReceivedRevenue: Math.round(totalReceivedRevenue * 100) / 100,
        totalPendingRevenue: Math.round(totalPendingRevenue * 100) / 100,
        totalCost: Math.round(totalCost * 100) / 100,
        totalProfit,
        overallMarginPercentage: overallMargin,
        totalPlannedBudget: Math.round(totalPlannedBudget * 100) / 100,
        totalRemainingBudget: Math.round(totalRemainingBudget * 100) / 100,
      },
      projectProfitabilities: profitabilities,
      recentExpenses: recentExpenses as unknown as ProjectExpenseDto[],
      recentRevenues: recentRevenues as unknown as ProjectRevenueDto[],
    };
  }
}

export const projectFinanceService = new ProjectFinanceService();
