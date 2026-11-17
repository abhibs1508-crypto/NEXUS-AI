export const referralsOpenApi = {
  '/api/v1/referrals': {
    get: {
      tags: ['Recruitment - Employee Referrals'],
      summary: 'List employee referrals',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
        { name: 'jobPostingId', in: 'query', schema: { type: 'string' } },
        { name: 'bonusStatus', in: 'query', schema: { type: 'string' } },
      ],
      responses: {
        200: { description: 'Paginated employee referrals' },
      },
    },
    post: {
      tags: ['Recruitment - Employee Referrals'],
      summary: 'Submit employee referral for open job posting',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['jobPostingId', 'candidateName', 'candidateEmail'],
              properties: {
                jobPostingId: { type: 'string', format: 'uuid' },
                candidateName: { type: 'string', example: 'Marcus Brody' },
                candidateEmail: { type: 'string', format: 'email', example: 'marcus.brody@gmail.com' },
                candidatePhone: { type: 'string', example: '+1-555-4321' },
                relationship: { type: 'string', example: 'Former Colleague at TechCorp' },
                resumeUrl: { type: 'string' },
                notes: { type: 'string', example: 'Top-tier backend developer with deep Kafka knowledge.' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Employee referral submitted' },
      },
    },
  },
  '/api/v1/referrals/{id}/bonus': {
    patch: {
      tags: ['Recruitment - Employee Referrals'],
      summary: 'Update referral bonus amount and status (Approved, Paid, Cancelled)',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['bonusStatus'],
              properties: {
                bonusAmount: { type: 'number', example: 2500 },
                bonusStatus: { type: 'string', enum: ['ELIGIBLE', 'PENDING_CONFIRMATION', 'APPROVED', 'PAID', 'CANCELLED'] },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Referral bonus updated' },
      },
    },
  },
};
