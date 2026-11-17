export const tasksOpenApiPaths = {
  '/tasks': {
    get: {
      tags: ['Task Management'],
      summary: 'List project tasks',
      description: 'Retrieves tasks with filtering by project, assignee, priority, status, and search keyword.',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
        { name: 'projectId', in: 'query', schema: { type: 'string', format: 'uuid' } },
        { name: 'assignedTo', in: 'query', schema: { type: 'string', format: 'uuid' } },
        { name: 'reporterId', in: 'query', schema: { type: 'string', format: 'uuid' } },
        { name: 'priority', in: 'query', schema: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] } },
        { name: 'status', in: 'query', schema: { type: 'string', enum: ['BACKLOG', 'TODO', 'IN_PROGRESS', 'IN_REVIEW', 'BLOCKED', 'COMPLETED'] } },
        { name: 'search', in: 'query', schema: { type: 'string' } },
      ],
      responses: {
        200: { description: 'Paginated list of tasks' },
      },
    },
    post: {
      tags: ['Task Management'],
      summary: 'Create a new task',
      description: 'Creates a task under a project and automatically re-evaluates project completion percentage.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['projectId', 'title'],
              properties: {
                projectId: { type: 'string', format: 'uuid' },
                assignedTo: { type: 'string', format: 'uuid' },
                reporterId: { type: 'string', format: 'uuid' },
                parentTaskId: { type: 'string', format: 'uuid' },
                title: { type: 'string', example: 'Implement JWT refresh rotation' },
                description: { type: 'string' },
                priority: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'], default: 'MEDIUM' },
                status: { type: 'string', enum: ['BACKLOG', 'TODO', 'IN_PROGRESS', 'IN_REVIEW', 'BLOCKED', 'COMPLETED'], default: 'BACKLOG' },
                startDate: { type: 'string', format: 'date' },
                dueDate: { type: 'string', format: 'date' },
                storyPoints: { type: 'integer', example: 5 },
                estimatedHours: { type: 'number', example: 16 },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Task created successfully' },
        404: { description: 'Project or parent task not found' },
      },
    },
  },
  '/tasks/kanban': {
    get: {
      tags: ['Task Management'],
      summary: 'Get Kanban board view',
      description: 'Returns tasks grouped by the 6 standard Kanban board columns: BACKLOG, TODO, IN_PROGRESS, IN_REVIEW, BLOCKED, COMPLETED.',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'projectId', in: 'query', schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Kanban board columns with tasks and status counts' },
      },
    },
  },
  '/tasks/{id}': {
    get: {
      tags: ['Task Management'],
      summary: 'Get task by ID',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Task details with subtasks, comments, and attachments' },
        404: { description: 'Task not found' },
      },
    },
    patch: {
      tags: ['Task Management'],
      summary: 'Update task',
      description: 'Updates task details, priority, or status. Marking status as COMPLETED sets completedAt and updates project health.',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                assignedTo: { type: 'string', format: 'uuid', nullable: true },
                reporterId: { type: 'string', format: 'uuid', nullable: true },
                parentTaskId: { type: 'string', format: 'uuid', nullable: true },
                title: { type: 'string' },
                description: { type: 'string' },
                priority: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] },
                status: { type: 'string', enum: ['BACKLOG', 'TODO', 'IN_PROGRESS', 'IN_REVIEW', 'BLOCKED', 'COMPLETED'] },
                startDate: { type: 'string', format: 'date', nullable: true },
                dueDate: { type: 'string', format: 'date', nullable: true },
                storyPoints: { type: 'integer', nullable: true },
                estimatedHours: { type: 'number', nullable: true },
                actualHours: { type: 'number' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Task updated successfully' },
        404: { description: 'Task not found' },
      },
    },
  },
  '/tasks/{id}/comments': {
    post: {
      tags: ['Task Management'],
      summary: 'Add comment to task',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['comment'],
              properties: {
                comment: { type: 'string', example: 'PR ready for review on feature branch.' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Comment added successfully' },
        404: { description: 'Task not found' },
      },
    },
  },
  '/tasks/{id}/attachments': {
    post: {
      tags: ['Task Management'],
      summary: 'Add file attachment to task',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['fileUrl'],
              properties: {
                fileUrl: { type: 'string', format: 'url', example: 'https://storage.nexus-ai.io/tasks/spec-v1.pdf' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Attachment added successfully' },
        404: { description: 'Task not found' },
      },
    },
  },
};
