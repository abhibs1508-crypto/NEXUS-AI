export const socialReactionsOpenApi = {
  '/api/v1/reactions/analytics': {
    get: {
      tags: ['Social Reactions'],
      summary: 'Get organization-wide social reaction analytics and contributor rankings',
      responses: {
        200: { description: 'Reaction metrics and breakdown' },
      },
    },
  },
};
