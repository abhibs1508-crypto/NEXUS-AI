import { env } from '../../config/env';

export const loansOpenApiPaths: Record<string, unknown> = {
  [`${env.API_PREFIX}/loans`]: {
    post: {
      tags: ['Payroll - Loans & Advances'],
      summary: 'Issue Loan or Salary Advance to Employee (loan.manage)',
      security: [{ BearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            example: {
              employeeId: 'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d',
              title: 'Emergency Medical Loan',
              principalAmount: 2400,
              interestPercentage: 0,
              monthlyDeduction: 200,
              startDate: '2026-04-01',
            },
          },
        },
      },
      responses: { '201': { description: 'Employee loan created in ACTIVE status' } },
    },
    get: {
      tags: ['Payroll - Loans & Advances'],
      summary: 'List & Filter Employee Loans (loan.manage / salary.read)',
      security: [{ BearerAuth: [] }],
      responses: { '200': { description: 'Paginated employee loans list' } },
    },
  },
  [`${env.API_PREFIX}/loans/{id}`]: {
    patch: {
      tags: ['Payroll - Loans & Advances'],
      summary: 'Update Loan Details or Terminate Early (loan.manage)',
      security: [{ BearerAuth: [] }],
      responses: { '200': { description: 'Employee loan updated' } },
    },
  },
};
