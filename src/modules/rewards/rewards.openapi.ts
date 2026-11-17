export const rewardsOpenApi = {
  '/api/v1/rewards/catalog': {
    get: {
      tags: ['Rewards'],
      summary: 'List active rewards in the reward catalog',
      responses: {
        200: { description: 'Paginated reward catalog items' },
      },
    },
    post: {
      tags: ['Rewards'],
      summary: 'Add a new item to the reward catalog',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['title', 'pointsCost'],
              properties: {
                title: { type: 'string' },
                description: { type: 'string' },
                rewardType: {
                  type: 'string',
                  enum: ['POINTS', 'MERCHANDISE', 'GIFT_CARD', 'TRAINING_CREDIT', 'EXPERIENCE'],
                },
                pointsCost: { type: 'integer' },
                stockQuantity: { type: 'integer' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Item created' },
      },
    },
  },
  '/api/v1/rewards/wallet/me': {
    get: {
      tags: ['Rewards'],
      summary: 'Get current user reward wallet balance and transaction ledger',
      responses: {
        200: { description: 'Wallet points balance and transactions' },
      },
    },
  },
  '/api/v1/rewards/redeem': {
    post: {
      tags: ['Rewards'],
      summary: 'Redeem reward points for an item in the catalog',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['catalogItemId'],
              properties: {
                catalogItemId: { type: 'string', format: 'uuid' },
                shippingAddress: { type: 'string' },
                notes: { type: 'string' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Redemption request created' },
      },
    },
  },
};
