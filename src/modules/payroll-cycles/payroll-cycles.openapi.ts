import { env } from '../../config/env';

export const payrollCyclesOpenApiPaths: Record<string, unknown> = {
  [`${env.API_PREFIX}/payroll-cycles`]: {
    get: {
      tags: ['Payroll - Payroll Cycles'],
      summary: 'List Payroll Cycles (payroll.read / payroll.manage)',
      security: [{ BearerAuth: [] }],
      responses: { '200': { description: 'Paginated payroll cycles list' } },
    },
    post: {
      tags: ['Payroll - Payroll Cycles'],
      summary: 'Create Monthly Payroll Cycle (payroll.manage)',
      security: [{ BearerAuth: [] }],
      responses: { '201': { description: 'Payroll cycle created' } },
    },
  },
  [`${env.API_PREFIX}/payroll-cycles/{id}`]: {
    get: {
      tags: ['Payroll - Payroll Cycles'],
      summary: 'Get Payroll Cycle by ID (payroll.read)',
      security: [{ BearerAuth: [] }],
      responses: { '200': { description: 'Payroll cycle details' } },
    },
    patch: {
      tags: ['Payroll - Payroll Cycles'],
      summary: 'Update Payroll Cycle by ID (payroll.manage)',
      security: [{ BearerAuth: [] }],
      responses: { '200': { description: 'Payroll cycle updated' } },
    },
  },
};
