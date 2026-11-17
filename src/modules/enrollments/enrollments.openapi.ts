export const enrollmentsOpenApi = {
  '/api/v1/enrollments': {
    post: {
      tags: ['Learning - Enrollments'],
      summary: 'Enroll employee in a course',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['courseId'],
              properties: {
                courseId: { type: 'string', format: 'uuid' },
                employeeId: { type: 'string', format: 'uuid' },
                enrollmentType: { type: 'string', enum: ['SELF_ENROLLED', 'MANAGER_ASSIGNED', 'MANDATORY_ASSIGNED'] },
                dueDate: { type: 'string', format: 'date-time' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Enrolled in course' },
      },
    },
  },
  '/api/v1/enrollments/my': {
    get: {
      tags: ['Learning - Enrollments'],
      summary: 'Get current user course enrollments',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'Enrollments list' },
      },
    },
  },
  '/api/v1/enrollments/{id}': {
    get: {
      tags: ['Learning - Enrollments'],
      summary: 'Get enrollment details by ID',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      responses: {
        200: { description: 'Enrollment with course modules, contents and progress' },
      },
    },
  },
  '/api/v1/enrollments/{id}/progress': {
    patch: {
      tags: ['Learning - Enrollments'],
      summary: 'Update content progress',
      security: [{ bearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['contentId', 'status'],
              properties: {
                contentId: { type: 'string', format: 'uuid' },
                status: { type: 'string', enum: ['NOT_STARTED', 'IN_PROGRESS', 'COMPLETED'] },
                timeSpentMinutes: { type: 'integer' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Progress updated' },
      },
    },
  },
  '/api/v1/enrollments/{id}/assessments/{assessmentId}/submit': {
    post: {
      tags: ['Learning - Enrollments'],
      summary: 'Submit answers for course assessment attempt',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        { name: 'assessmentId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
      ],
      responses: {
        201: { description: 'Assessment graded and attempt stored' },
      },
    },
  },
};
