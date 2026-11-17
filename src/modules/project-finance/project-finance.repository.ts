import { ProjectBudget, ProjectExpense, ProjectRevenue } from '@prisma/client';
import { prisma } from '../../config/database';
import {
  CreateProjectExpenseInput,
  CreateProjectRevenueInput,
  UpdateProjectBudgetInput,
} from './project-finance.types';

export class ProjectFinanceRepository {
  public async createExpense(data: CreateProjectExpenseInput): Promise<ProjectExpense> {
    return prisma.$transaction(async (tx) => {
      const expense = await tx.projectExpense.create({
        data: {
          projectId: data.projectId,
          category: data.category,
          amount: data.amount,
          description: data.description,
          expenseDate: new Date(data.expenseDate),
        },
        include: {
          project: { select: { id: true, name: true, code: true } },
        },
      });

      // Update project budget actual cost
      await tx.projectBudget.upsert({
        where: { projectId: data.projectId },
        update: {
          actualCost: { increment: data.amount },
          remainingBudget: { decrement: data.amount },
        },
        create: {
          projectId: data.projectId,
          plannedBudget: 0,
          actualCost: data.amount,
          forecastCost: data.amount,
          remainingBudget: -data.amount,
          burnRate: 0,
        },
      });

      return expense;
    });
  }

  public async createRevenue(data: CreateProjectRevenueInput): Promise<ProjectRevenue> {
    const received = data.receivedAmount ?? 0;
    const pending = Math.max(0, data.invoiceAmount - received);

    return prisma.projectRevenue.create({
      data: {
        projectId: data.projectId,
        milestoneId: data.milestoneId,
        invoiceAmount: data.invoiceAmount,
        receivedAmount: received,
        pendingAmount: pending,
        invoiceDate: new Date(data.invoiceDate),
      },
      include: {
        project: { select: { id: true, name: true, code: true } },
        milestone: { select: { id: true, title: true } },
      },
    });
  }

  public async updateBudget(
    projectId: string,
    data: UpdateProjectBudgetInput
  ): Promise<ProjectBudget> {
    const existing = await prisma.projectBudget.findUnique({
      where: { projectId },
    });

    const plannedBudget = data.plannedBudget;
    const actualCost = existing?.actualCost ?? 0;
    const remainingBudget = Math.max(0, plannedBudget - actualCost);

    return prisma.projectBudget.upsert({
      where: { projectId },
      update: {
        plannedBudget,
        remainingBudget,
        forecastCost: Math.max(plannedBudget, actualCost),
      },
      create: {
        projectId,
        plannedBudget,
        actualCost: 0,
        forecastCost: plannedBudget,
        remainingBudget: plannedBudget,
        burnRate: 0,
      },
    });
  }

  public async getProjectFinancialDetails(organizationId: string, projectId?: string) {
    return prisma.project.findMany({
      where: {
        organizationId,
        ...(projectId ? { id: projectId } : {}),
      },
      include: {
        client: { select: { id: true, name: true } },
        budgetDetails: true,
        expenses: {
          orderBy: { expenseDate: 'desc' },
        },
        revenues: {
          orderBy: { invoiceDate: 'desc' },
        },
        timesheetEntries: {
          include: {
            timesheet: {
              include: {
                employee: {
                  include: {
                    employeeSalaries: {
                      where: { isActive: true },
                      take: 1,
                    },
                  },
                },
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  public async getRecentExpenses(organizationId: string, limit = 10) {
    return prisma.projectExpense.findMany({
      where: {
        project: { organizationId },
      },
      take: limit,
      orderBy: { expenseDate: 'desc' },
      include: {
        project: { select: { id: true, name: true, code: true } },
      },
    });
  }

  public async getRecentRevenues(organizationId: string, limit = 10) {
    return prisma.projectRevenue.findMany({
      where: {
        project: { organizationId },
      },
      take: limit,
      orderBy: { invoiceDate: 'desc' },
      include: {
        project: { select: { id: true, name: true, code: true } },
        milestone: { select: { id: true, title: true } },
      },
    });
  }
}

export const projectFinanceRepository = new ProjectFinanceRepository();
