import { env } from '../../config/env';

export const salaryComponentsOpenApiPaths: Record<string, unknown> = {
  [`${env.API_PREFIX}/salary-components`]: {
    get: {
      tags: ['Payroll - Salary Components'],
      summary: 'List Salary Components (salary.read / salary.manage)',
      security: [{ BearerAuth: [] }],
      responses: { '200': { description: 'Paginated salary components list' } },
    },
    post: {
      tags: ['Payroll - Salary Components'],
      summary: 'Create Salary Component (salary.manage)',
      security: [{ BearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            example: {
              name: 'Basic Salary',
              code: 'BASIC',
              componentType: 'EARNING',
              calculationType: 'PERCENTAGE',
              isTaxable: true,
              description: 'Base compensation component (50% of CTC)',
            },
          },
        },
      },
      responses: { '201': { description: 'Salary component created' } },
    },
  },
  [`${env.API_PREFIX}/salary-components/{id}`]: {
    patch: {
      tags: ['Payroll - Salary Components'],
      summary: 'Update Salary Component by ID (salary.manage)',
      security: [{ BearerAuth: [] }],
      responses: { '200': { description: 'Salary component updated' } },
    },
    delete: {
      tags: ['Payroll - Salary Components'],
      summary: 'Delete Salary Component by ID (salary.manage)',
      security: [{ BearerAuth: [] }],
      responses: { '200': { description: 'Salary component deleted' } },
    },
  },
};
