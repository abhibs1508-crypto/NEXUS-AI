import { env } from '../../config/env';

export const payrollOpenApiPaths: Record<string, unknown> = {
  [`${env.API_PREFIX}/payroll/preview`]: {
    post: {
      tags: ['Payroll - Payroll Engine'],
      summary: 'Payroll Preview (Dry-Run Mode without Committing) (payroll.process / payroll.manage)',
      security: [{ BearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            example: {
              payrollCycleId: 'c2b489ef-3b10-466d-8e43-8519de52e123',
            },
          },
        },
      },
      responses: { '200': { description: 'Dry-run preview with summary and formula breakdown' } },
    },
  },
  [`${env.API_PREFIX}/payroll/process`]: {
    post: {
      tags: ['Payroll - Payroll Engine'],
      summary: 'Batch Process & Commit Monthly Payroll (payroll.process / payroll.manage)',
      security: [{ BearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            example: {
              payrollCycleId: 'c2b489ef-3b10-466d-8e43-8519de52e123',
            },
          },
        },
      },
      responses: { '201': { description: 'Payroll processed, payslips generated, and loans/reimbursements updated' } },
    },
  },
  [`${env.API_PREFIX}/payroll/lock`]: {
    post: {
      tags: ['Payroll - Payroll Engine'],
      summary: 'Lock Payroll Cycle & Runs (payroll.lock / payroll.manage)',
      security: [{ BearerAuth: [] }],
      responses: { '200': { description: 'Payroll cycle and runs locked' } },
    },
  },
  [`${env.API_PREFIX}/payroll`]: {
    get: {
      tags: ['Payroll - Payroll Engine'],
      summary: 'List Organization Payroll Runs (payroll.read / payroll.manage)',
      security: [{ BearerAuth: [] }],
      responses: { '200': { description: 'Paginated payroll runs list' } },
    },
  },
  [`${env.API_PREFIX}/payroll/{id}`]: {
    get: {
      tags: ['Payroll - Payroll Engine'],
      summary: 'Get Payroll Run by ID with Full Audit Mode Breakdown (payroll.read)',
      security: [{ BearerAuth: [] }],
      responses: { '200': { description: 'Payroll run details and audit mode explanation' } },
    },
  },
};
