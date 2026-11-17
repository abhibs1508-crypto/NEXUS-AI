import { env } from '../../config/env';

export const employeeSalaryOpenApiPaths: Record<string, unknown> = {
  [`${env.API_PREFIX}/employee-salary`]: {
    post: {
      tags: ['Payroll - Employee Salary'],
      summary: 'Assign Salary & Structure to Employee (salary.manage)',
      security: [{ BearerAuth: [] }],
      responses: { '201': { description: 'Employee salary assigned' } },
    },
  },
  [`${env.API_PREFIX}/employee-salary/{employeeId}`]: {
    get: {
      tags: ['Payroll - Employee Salary'],
      summary: 'Get Employee Salary & Revision History (salary.read / salary.manage)',
      security: [{ BearerAuth: [] }],
      responses: { '200': { description: 'Employee salary details and revision history' } },
    },
    patch: {
      tags: ['Payroll - Employee Salary'],
      summary: 'Revise Employee Salary & Track Revision Audit (salary.manage)',
      security: [{ BearerAuth: [] }],
      responses: { '200': { description: 'Employee salary revised' } },
    },
  },
};
