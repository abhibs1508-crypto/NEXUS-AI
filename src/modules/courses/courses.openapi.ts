export const coursesOpenApi = {
  '/api/v1/courses/categories': {
    get: {
      tags: ['Learning - Courses'],
      summary: 'Get all course categories',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'Course categories list' },
        401: { description: 'Unauthorized' },
      },
    },
    post: {
      tags: ['Learning - Courses'],
      summary: 'Create course category (course.manage)',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['name'],
              properties: {
                name: { type: 'string', example: 'Cloud Architecture' },
                description: { type: 'string', example: 'Enterprise cloud systems and patterns' },
                code: { type: 'string', example: 'CAT-CLOUD' },
                icon: { type: 'string', example: 'cloud' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Category created' },
      },
    },
  },
  '/api/v1/courses': {
    get: {
      tags: ['Learning - Courses'],
      summary: 'List courses with filters',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
        { name: 'categoryId', in: 'query', schema: { type: 'string' } },
        { name: 'level', in: 'query', schema: { type: 'string' } },
        { name: 'format', in: 'query', schema: { type: 'string' } },
        { name: 'status', in: 'query', schema: { type: 'string' } },
        { name: 'isMandatory', in: 'query', schema: { type: 'boolean' } },
        { name: 'search', in: 'query', schema: { type: 'string' } },
      ],
      responses: {
        200: { description: 'Courses list' },
      },
    },
    post: {
      tags: ['Learning - Courses'],
      summary: 'Create a new course (course.manage)',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['title'],
              properties: {
                title: { type: 'string', example: 'Advanced Microservices Architecture' },
                code: { type: 'string', example: 'CS-MICRO-401' },
                categoryId: { type: 'string', format: 'uuid' },
                description: { type: 'string' },
                level: { type: 'string', enum: ['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT'] },
                format: { type: 'string', enum: ['SELF_PACED', 'INSTRUCTOR_LED', 'BLENDED', 'VIRTUAL_CLASSROOM'] },
                durationMinutes: { type: 'integer', example: 120 },
                passingScore: { type: 'number', example: 80 },
                isMandatory: { type: 'boolean', default: false },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Course created' },
      },
    },
  },
  '/api/v1/courses/{id}': {
    get: {
      tags: ['Learning - Courses'],
      summary: 'Get course details by ID',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Course details with modules and contents' },
        404: { description: 'Course not found' },
      },
    },
    patch: {
      tags: ['Learning - Courses'],
      summary: 'Update course (course.manage)',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Course updated' },
      },
    },
    delete: {
      tags: ['Learning - Courses'],
      summary: 'Delete course (course.manage)',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Course deleted' },
      },
    },
  },
  '/api/v1/courses/{id}/publish': {
    patch: {
      tags: ['Learning - Courses'],
      summary: 'Publish a course (course.manage)',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Course published' },
      },
    },
  },
  '/api/v1/courses/{id}/modules': {
    post: {
      tags: ['Learning - Courses'],
      summary: 'Add a module to course (course.manage)',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        201: { description: 'Module added' },
      },
    },
  },
  '/api/v1/courses/modules/{moduleId}/content': {
    post: {
      tags: ['Learning - Courses'],
      summary: 'Add content to module (course.manage)',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'moduleId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        201: { description: 'Content added' },
      },
    },
  },
  '/api/v1/courses/{id}/assessments': {
    post: {
      tags: ['Learning - Courses'],
      summary: 'Add an assessment to course (course.manage)',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        201: { description: 'Assessment created' },
      },
    },
  },
};
