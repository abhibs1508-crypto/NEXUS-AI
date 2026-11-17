import { env } from '../../config/env';

export const payslipsOpenApiPaths: Record<string, unknown> = {
  [`${env.API_PREFIX}/payslips/me`]: {
    get: {
      tags: ['Payroll - Payslips'],
      summary: 'Get Current Employee Payslips (salary.read / payroll.read)',
      security: [{ BearerAuth: [] }],
      responses: { '200': { description: 'Paginated personal payslips list' } },
    },
  },
  [`${env.API_PREFIX}/payslips/{id}`]: {
    get: {
      tags: ['Payroll - Payslips'],
      summary: 'Get Payslip by ID (with ownership check) (salary.read / payroll.read)',
      security: [{ BearerAuth: [] }],
      responses: { '200': { description: 'Payslip details' } },
    },
  },
  [`${env.API_PREFIX}/payslips/{id}/download`]: {
    get: {
      tags: ['Payroll - Payslips'],
      summary: 'Download Payslip & Salary Summary (payroll.export / payroll.read)',
      security: [{ BearerAuth: [] }],
      responses: { '200': { description: 'Payslip download payload with salary breakdown in words' } },
    },
  },
};
