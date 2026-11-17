import { env } from '../../config/env';

export const salaryStructuresOpenApiPaths: Record<string, unknown> = {
  [`${env.API_PREFIX}/salary-structures`]: {
    get: {
      tags: ['Payroll - Salary Structures'],
      summary: 'List Salary Structures with Component Breakdown (salary.read / salary.manage)',
      security: [{ BearerAuth: [] }],
      responses: { '200': { description: 'Paginated salary structures list' } },
    },
    post: {
      tags: ['Payroll - Salary Structures'],
      summary: 'Create Salary Structure & Structure Items (salary.manage)',
      security: [{ BearerAuth: [] }],
      responses: { '201': { description: 'Salary structure created' } },
    },
  },
  [`${env.API_PREFIX}/salary-structures/{id}`]: {
    get: {
      tags: ['Payroll - Salary Structures'],
      summary: 'Get Salary Structure by ID (salary.read)',
      security: [{ BearerAuth: [] }],
      responses: { '200': { description: 'Salary structure details' } },
    },
    patch: {
      tags: ['Payroll - Salary Structures'],
      summary: 'Update Salary Structure & Items by ID (salary.manage)',
      security: [{ BearerAuth: [] }],
      responses: { '200': { description: 'Salary structure updated' } },
    },
    delete: {
      tags: ['Payroll - Salary Structures'],
      summary: 'Delete Salary Structure by ID (salary.manage)',
      security: [{ BearerAuth: [] }],
      responses: { '200': { description: 'Salary structure deleted' } },
    },
  },
};
