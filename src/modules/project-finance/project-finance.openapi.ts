export const projectFinanceOpenApiPaths = {
  '/project-finance/dashboard': {
    get: {
      tags: ['Project Financial Intelligence'],
      summary: 'Get organization financial dashboard',
      description: 'Provides organization-wide revenue, cost, profit, and budget analytics alongside project-level profitability matrices.',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'Project financial intelligence overview' },
      },
    },
  },
  '/project-finance/profitability': {
    get: {
      tags: ['Project Financial Intelligence'],
      summary: 'Get project profitability breakdown',
      description: 'Calculates project profit margins using Project Cost Engine (Labor + Expenses + 15% Overheads), Profitability Engine, and Burn Rate Engine.',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'projectId', in: 'query', schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Project profitability breakdown with margin % and burn rate' },
      },
    },
  },
  '/project-finance/expenses': {
    post: {
      tags: ['Project Financial Intelligence'],
      summary: 'Record project expense',
      description: 'Records a project expense and updates project budget actual cost and remaining budget.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['projectId', 'category', 'amount', 'expenseDate'],
              properties: {
                projectId: { type: 'string', format: 'uuid' },
                category: { type: 'string', example: 'Cloud Hosting & GPUs' },
                amount: { type: 'number', example: 4500 },
                description: { type: 'string', example: 'AWS cluster compute for sprint 6' },
                expenseDate: { type: 'string', format: 'date', example: '2026-03-01' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Expense recorded successfully' },
        404: { description: 'Project not found' },
      },
    },
  },
  '/project-finance/revenue': {
    post: {
      tags: ['Project Financial Intelligence'],
      summary: 'Record project invoice revenue',
      description: 'Records invoice amount and received amount for project or milestone billing.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['projectId', 'invoiceAmount', 'invoiceDate'],
              properties: {
                projectId: { type: 'string', format: 'uuid' },
                milestoneId: { type: 'string', format: 'uuid' },
                invoiceAmount: { type: 'number', example: 50000 },
                receivedAmount: { type: 'number', example: 50000, default: 0 },
                invoiceDate: { type: 'string', format: 'date', example: '2026-03-01' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Revenue recorded successfully' },
        404: { description: 'Project not found' },
      },
    },
  },
  '/project-finance/budgets/{projectId}': {
    patch: {
      tags: ['Project Financial Intelligence'],
      summary: 'Update project planned budget',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'projectId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['plannedBudget'],
              properties: {
                plannedBudget: { type: 'number', example: 150000 },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Budget updated successfully' },
        404: { description: 'Project not found' },
      },
    },
  },
};
