export const resourcesOpenApiPaths = {
  '/resources/allocations': {
    get: {
      tags: ['Resource Management'],
      summary: 'List resource allocations',
      description: 'Retrieves employee project allocations with percentage and type (BILLABLE, NON_BILLABLE, BENCH).',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
        { name: 'employeeId', in: 'query', schema: { type: 'string', format: 'uuid' } },
        { name: 'projectId', in: 'query', schema: { type: 'string', format: 'uuid' } },
        { name: 'allocationType', in: 'query', schema: { type: 'string', enum: ['BILLABLE', 'NON_BILLABLE', 'BENCH'] } },
        { name: 'activeOnly', in: 'query', schema: { type: 'boolean' } },
      ],
      responses: {
        200: { description: 'Paginated list of resource allocations' },
      },
    },
    post: {
      tags: ['Resource Management'],
      summary: 'Allocate employee to project',
      description: 'Creates a project resource allocation. Enforces maximum 100% total allocation cap to prevent resource over-allocation.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['employeeId', 'projectId', 'allocationPercentage', 'startDate'],
              properties: {
                employeeId: { type: 'string', format: 'uuid' },
                projectId: { type: 'string', format: 'uuid' },
                allocationPercentage: { type: 'number', minimum: 1, maximum: 100, example: 50 },
                allocationType: { type: 'string', enum: ['BILLABLE', 'NON_BILLABLE', 'BENCH'], default: 'BILLABLE' },
                startDate: { type: 'string', format: 'date', example: '2026-03-01' },
                endDate: { type: 'string', format: 'date', example: '2026-08-31' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Resource allocated successfully' },
        400: { description: 'Over-allocation (>100%) or invalid dates' },
      },
    },
  },
  '/resources/allocations/{id}': {
    delete: {
      tags: ['Resource Management'],
      summary: 'Deallocate resource from project',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Resource deallocated successfully' },
        404: { description: 'Allocation not found' },
      },
    },
  },
  '/resources/capacity': {
    get: {
      tags: ['Resource Management'],
      summary: 'Get employee capacity planning metrics',
      description: 'Returns available capacity per employee and categorizes into AVAILABLE (<=50%), PARTIALLY_AVAILABLE (50-100%), and UNAVAILABLE (>=100%).',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'departmentId', in: 'query', schema: { type: 'string', format: 'uuid' } },
        { name: 'status', in: 'query', schema: { type: 'string', enum: ['AVAILABLE', 'PARTIALLY_AVAILABLE', 'UNAVAILABLE'] } },
      ],
      responses: {
        200: { description: 'Capacity breakdown by employee' },
      },
    },
  },
  '/resources/bench': {
    get: {
      tags: ['Resource Management'],
      summary: 'Get bench management dashboard',
      description: 'Identifies unallocated staff, computes bench days, daily bench costs, and total monthly bench overhead.',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'Bench resources dashboard' },
      },
    },
  },
  '/resources/match-skills': {
    post: {
      tags: ['Resource Management'],
      summary: 'Match employees by required skills (Skill Matching Engine)',
      description: 'Evaluates required skills, levels, and experience against candidate profiles, factoring in current availability and performance score.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['requiredSkills'],
              properties: {
                projectId: { type: 'string', format: 'uuid' },
                limit: { type: 'integer', default: 10 },
                requiredSkills: {
                  type: 'array',
                  items: {
                    type: 'object',
                    required: ['skillName'],
                    properties: {
                      skillName: { type: 'string', example: 'TypeScript' },
                      minLevel: { type: 'string', enum: ['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT'], default: 'INTERMEDIATE' },
                      minYearsOfExperience: { type: 'number', default: 2 },
                      weight: { type: 'number', default: 1 },
                    },
                  },
                },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Ranked list of matching candidate profiles' },
      },
    },
  },
  '/resources/utilization': {
    get: {
      tags: ['Resource Management'],
      summary: 'Get resource utilization overview',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'Utilization metrics overview' },
      },
    },
  },
};
