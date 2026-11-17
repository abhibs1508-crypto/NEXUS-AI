import { env } from '../../config/env';

export const reimbursementsOpenApiPaths: Record<string, unknown> = {
  [`${env.API_PREFIX}/reimbursements`]: {
    post: {
      tags: ['Payroll - Reimbursements'],
      summary: 'Submit Reimbursement Request (reimbursement.request)',
      security: [{ BearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            example: {
              title: 'Client Lunch Meeting',
              category: 'MEALS',
              amount: 85.5,
              receiptUrl: 'https://res.cloudinary.com/nexus-ai/receipts/lunch-march.pdf',
              reason: 'Business lunch with enterprise client',
            },
          },
        },
      },
      responses: { '201': { description: 'Reimbursement claim submitted in PENDING status' } },
    },
    get: {
      tags: ['Payroll - Reimbursements'],
      summary: 'List & Filter Reimbursement Claims (reimbursement.request / reimbursement.approve)',
      security: [{ BearerAuth: [] }],
      responses: { '200': { description: 'Paginated reimbursements list' } },
    },
  },
  [`${env.API_PREFIX}/reimbursements/{id}/approve`]: {
    patch: {
      tags: ['Payroll - Reimbursements'],
      summary: 'Approve Reimbursement Claim (reimbursement.approve)',
      security: [{ BearerAuth: [] }],
      responses: { '200': { description: 'Reimbursement approved and queued for payroll payment' } },
    },
  },
  [`${env.API_PREFIX}/reimbursements/{id}/reject`]: {
    patch: {
      tags: ['Payroll - Reimbursements'],
      summary: 'Reject Reimbursement Claim (reimbursement.approve)',
      security: [{ BearerAuth: [] }],
      responses: { '200': { description: 'Reimbursement rejected' } },
    },
  },
};
