export interface ProjectBudgetDto {
  id: string;
  projectId: string;
  plannedBudget: number;
  actualCost: number;
  forecastCost: number;
  remainingBudget: number;
  burnRate: number;
  createdAt: Date;
}

export interface ProjectExpenseDto {
  id: string;
  projectId: string;
  category: string;
  amount: number;
  description: string | null;
  expenseDate: Date;
  createdAt: Date;
  project?: { id: string; name: string; code: string };
}

export interface ProjectRevenueDto {
  id: string;
  projectId: string;
  milestoneId: string | null;
  invoiceAmount: number;
  receivedAmount: number;
  pendingAmount: number;
  invoiceDate: Date;
  createdAt: Date;
  project?: { id: string; name: string; code: string };
  milestone?: { id: string; title: string } | null;
}

export interface CreateProjectExpenseInput {
  projectId: string;
  category: string;
  amount: number;
  description?: string;
  expenseDate: string | Date;
}

export interface CreateProjectRevenueInput {
  projectId: string;
  milestoneId?: string;
  invoiceAmount: number;
  receivedAmount?: number;
  invoiceDate: string | Date;
}

export interface UpdateProjectBudgetInput {
  plannedBudget: number;
}

export interface ProjectProfitabilityDto {
  projectId: string;
  projectCode: string;
  projectName: string;
  clientName: string | null;
  revenue: number;
  receivedRevenue: number;
  pendingRevenue: number;
  costBreakdown: {
    laborCost: number;
    expensesCost: number;
    overheadCost: number;
    totalCost: number;
  };
  profit: number;
  profitMarginPercentage: number;
  isProfitable: boolean;
  budgetStatus: {
    plannedBudget: number;
    remainingBudget: number;
    budgetUtilizationPercentage: number;
    burnRateDaily: number;
    burnRateMonthly: number;
    forecastOverrun: number;
  };
}

export interface FinancialDashboardDto {
  organizationSummary: {
    totalRevenue: number;
    totalReceivedRevenue: number;
    totalPendingRevenue: number;
    totalCost: number;
    totalProfit: number;
    overallMarginPercentage: number;
    totalPlannedBudget: number;
    totalRemainingBudget: number;
  };
  projectProfitabilities: ProjectProfitabilityDto[];
  recentExpenses: ProjectExpenseDto[];
  recentRevenues: ProjectRevenueDto[];
}
