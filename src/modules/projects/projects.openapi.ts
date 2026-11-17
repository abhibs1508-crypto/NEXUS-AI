export const projectsOpenApiPaths = {
  '/projects': {
    get: {
      tags: ['Project Management'],
      summary: 'List projects',
      description: 'Retrieves all organization projects with completion percentages, managers, and member counts. Requires feature flags HRMS and WORKFORCE.',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
        { name: 'search', in: 'query', schema: { type: 'string' } },
        { name: 'status', in: 'query', schema: { type: 'string', enum: ['PLANNED', 'ACTIVE', 'ON_HOLD', 'COMPLETED', 'CANCELLED'] } },
        { name: 'health', in: 'query', schema: { type: 'string', enum: ['GREEN', 'AMBER', 'RED'] } },
        { name: 'clientId', in: 'query', schema: { type: 'string', format: 'uuid' } },
        { name: 'projectManagerId', in: 'query', schema: { type: 'string', format: 'uuid' } },
      ],
      responses: {
        200: { description: 'Paginated list of projects' },
      },
    },
    post: {
      tags: ['Project Management'],
      summary: 'Create project',
      description: 'Creates a project and automatically initializes its project budget record. Requires feature flags HRMS and WORKFORCE.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['name', 'code', 'startDate', 'endDate'],
              properties: {
                clientId: { type: 'string', format: 'uuid' },
                name: { type: 'string', example: 'Enterprise Cloud Migration' },
                code: { type: 'string', example: 'PRJ-2026-001' },
                description: { type: 'string' },
                budget: { type: 'number', example: 120000 },
                startDate: { type: 'string', format: 'date', example: '2026-01-01' },
                endDate: { type: 'string', format: 'date', example: '2026-06-30' },
                projectManagerId: { type: 'string', format: 'uuid' },
                status: { type: 'string', enum: ['PLANNED', 'ACTIVE', 'ON_HOLD', 'COMPLETED', 'CANCELLED'], default: 'PLANNED' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Project created successfully' },
        409: { description: 'Project code already exists' },
      },
    },
  },
  '/projects/delivery-dashboard': {
    get: {
      tags: ['Project Management'],
      summary: 'Get organization project delivery dashboard',
      description: 'Returns health breakdowns, active, delayed, at-risk, and on-track delivery analytics.',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'Delivery dashboard metrics' },
      },
    },
  },
  '/projects/{id}': {
    get: {
      tags: ['Project Management'],
      summary: 'Get project details by ID',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Project details with client, members, and milestones' },
        404: { description: 'Project not found' },
      },
    },
    patch: {
      tags: ['Project Management'],
      summary: 'Update project details',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                code: { type: 'string' },
                description: { type: 'string' },
                budget: { type: 'number' },
                startDate: { type: 'string', format: 'date' },
                endDate: { type: 'string', format: 'date' },
                actualEndDate: { type: 'string', format: 'date', nullable: true },
                projectManagerId: { type: 'string', format: 'uuid', nullable: true },
                status: { type: 'string', enum: ['PLANNED', 'ACTIVE', 'ON_HOLD', 'COMPLETED', 'CANCELLED'] },
                health: { type: 'string', enum: ['GREEN', 'AMBER', 'RED'] },
                completionPercentage: { type: 'number', minimum: 0, maximum: 100 },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Project updated successfully' },
        404: { description: 'Project not found' },
      },
    },
  },
  '/projects/{id}/members': {
    post: {
      tags: ['Project Management'],
      summary: 'Assign member to project',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['employeeId', 'role', 'startDate'],
              properties: {
                employeeId: { type: 'string', format: 'uuid' },
                role: { type: 'string', example: 'Lead Architect' },
                allocationPercentage: { type: 'number', example: 100, default: 100 },
                startDate: { type: 'string', format: 'date', example: '2026-01-01' },
                endDate: { type: 'string', format: 'date', example: '2026-06-30' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Member assigned to project successfully' },
        409: { description: 'Employee already assigned to project' },
      },
    },
  },
  '/projects/{id}/milestones': {
    post: {
      tags: ['Project Management'],
      summary: 'Create project milestone',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['title', 'targetDate'],
              properties: {
                title: { type: 'string', example: 'Phase 1 MVP Release' },
                description: { type: 'string', example: 'Core architecture and auth modules delivered' },
                targetDate: { type: 'string', format: 'date', example: '2026-03-31' },
                status: { type: 'string', default: 'PENDING' },
                weight: { type: 'number', default: 1.0 },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Milestone created successfully' },
        404: { description: 'Project not found' },
      },
    },
  },
  '/projects/{id}/dashboard': {
    get: {
      tags: ['Project Management'],
      summary: 'Get project summary dashboard',
      description: 'Returns real-time project metrics: task progress, budget burned vs remaining, milestones, risks, and health assessment.',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Project dashboard metrics' },
        404: { description: 'Project not found' },
      },
    },
  },
  '/projects/{id}/health': {
    get: {
      tags: ['Project Management'],
      summary: 'Evaluate project health via Project Health Engine',
      description: 'Dynamically computes GREEN, AMBER, or RED health based on task completion %, milestone weights %, budget variance %, schedule variance %, and critical blockers.',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Project health engine assessment' },
        404: { description: 'Project not found' },
      },
    },
  },
};
