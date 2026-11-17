export const utilizationOpenApiPaths = {
  '/utilization': {
    get: {
      tags: ['Utilization Management'],
      summary: 'Get resource utilization metrics',
      description: 'Calculates employee and organization utilization using the Utilization Engine formula: (Billable Hours / Capacity Hours) * 100. Categorizes into UNDERUTILIZED (0-40%), OPTIMAL (40-80%), FULLY_UTILIZED (80-100%), and OVERLOADED (>100%).',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'startDate', in: 'query', schema: { type: 'string', format: 'date' } },
        { name: 'endDate', in: 'query', schema: { type: 'string', format: 'date' } },
        { name: 'departmentId', in: 'query', schema: { type: 'string', format: 'uuid' } },
        { name: 'classification', in: 'query', schema: { type: 'string', enum: ['UNDERUTILIZED', 'OPTIMAL', 'FULLY_UTILIZED', 'OVERLOADED'] } },
      ],
      responses: {
        200: { description: 'Resource utilization report with classification breakdowns' },
      },
    },
  },
  '/utilization/heatmap': {
    get: {
      tags: ['Utilization Management'],
      summary: 'Get resource utilization heatmap',
      description: 'Visual heatmap distribution of staff across departments and classification bands.',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'Heatmap overview with department breakdowns' },
      },
    },
  },
};
