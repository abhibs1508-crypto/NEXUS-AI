import { env } from '../../config/env';

export const compensationOpenApiPaths: Record<string, unknown> = {
  [`${env.API_PREFIX}/compensation/dashboard`]: {
    get: {
      tags: ['Payroll - Compensation Analytics'],
      summary: 'Employee Cost Dashboard & Payroll Analytics (compensation.read)',
      security: [{ BearerAuth: [] }],
      responses: { '200': { description: 'Enterprise payroll cost dashboard metrics' } },
    },
  },
  [`${env.API_PREFIX}/compensation/benchmark`]: {
    get: {
      tags: ['Payroll - Compensation Analytics'],
      summary: 'Compensation Benchmark Report (Band, Level & Department Wise) (compensation.read)',
      security: [{ BearerAuth: [] }],
      responses: { '200': { description: 'Salary benchmark analytics report' } },
    },
  },
  [`${env.API_PREFIX}/compensation/increment-simulator`]: {
    get: {
      tags: ['Payroll - Compensation Analytics'],
      summary: 'Increment Simulator for Projected Payroll Impact (compensation.read / compensation.manage)',
      security: [{ BearerAuth: [] }],
      parameters: [
        {
          name: 'percentage',
          in: 'query',
          required: true,
          schema: { type: 'number', example: 12 },
          description: 'Percentage increment (e.g. 10%, 12%, 15%)',
        },
        {
          name: 'departmentId',
          in: 'query',
          required: false,
          schema: { type: 'string', format: 'uuid' },
          description: 'Optional department ID to simulate departmental increment',
        },
      ],
      responses: { '200': { description: 'Projected organizational and departmental cost impact' } },
    },
  },
};
