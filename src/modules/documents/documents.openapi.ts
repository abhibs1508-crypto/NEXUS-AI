export const documentsOpenApi = {
  '/api/v1/documents': {
    get: {
      tags: ['Documents - DMS'],
      summary: 'List documents with metadata filters (document.read)',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
        { name: 'query', in: 'query', schema: { type: 'string' } },
        { name: 'documentType', in: 'query', schema: { type: 'string' } },
        { name: 'classification', in: 'query', schema: { type: 'string' } },
        { name: 'status', in: 'query', schema: { type: 'string' } },
        { name: 'categoryId', in: 'query', schema: { type: 'string' } },
        { name: 'folderId', in: 'query', schema: { type: 'string' } },
      ],
      responses: {
        200: { description: 'Documents retrieved successfully' },
        401: { description: 'Unauthorized' },
        403: { description: 'Forbidden' },
      },
    },
    post: {
      tags: ['Documents - DMS'],
      summary: 'Upload and create new enterprise document (document.write)',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['title', 'documentType', 'fileType', 'fileUrl', 'fileSize'],
              properties: {
                title: { type: 'string', example: 'Standard Employment Agreement' },
                documentType: { type: 'string', example: 'CONTRACT' },
                classification: { type: 'string', example: 'CONFIDENTIAL' },
                fileType: { type: 'string', example: 'PDF' },
                fileUrl: { type: 'string', example: 'https://cdn.nexus-ai.io/docs/contract-001.pdf' },
                fileSize: { type: 'integer', example: 1048576 },
                checksumSha256: { type: 'string', example: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855' },
                tags: { type: 'array', items: { type: 'string' }, example: ['Legal', 'Employment'] },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Document created successfully' },
      },
    },
  },
  '/api/v1/documents/search': {
    get: {
      tags: ['Documents - Search'],
      summary: 'Enterprise document multi-attribute search and ranking (document.read)',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'query', in: 'query', schema: { type: 'string' }, example: 'Aadhaar' },
        { name: 'documentType', in: 'query', schema: { type: 'string' } },
        { name: 'classification', in: 'query', schema: { type: 'string' } },
      ],
      responses: {
        200: { description: 'Ranked search results' },
      },
    },
  },
  '/api/v1/documents/analytics': {
    get: {
      tags: ['Documents - Analytics'],
      summary: 'Document storage, compliance & approval analytics (document.analytics.read)',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'Document analytics summary' },
      },
    },
  },
  '/api/v1/documents/categories': {
    get: {
      tags: ['Documents - Categories'],
      summary: 'Get all document categories (document.read)',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'Categories list' },
      },
    },
    post: {
      tags: ['Documents - Categories'],
      summary: 'Create document category (document.manage)',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['name', 'code'],
              properties: {
                name: { type: 'string', example: 'Financial Statements' },
                code: { type: 'string', example: 'CAT-FIN' },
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
  '/api/v1/documents/folders': {
    get: {
      tags: ['Documents - Folders'],
      summary: 'Get all document folders (document.read)',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'Folders list' },
      },
    },
    post: {
      tags: ['Documents - Folders'],
      summary: 'Create document folder (document.manage)',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['name'],
              properties: {
                name: { type: 'string', example: 'Company Policies' },
                parentFolderId: { type: 'string' },
                color: { type: 'string', example: '#4F46E5' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Folder created' },
      },
    },
  },
  '/api/v1/documents/retention/policies': {
    get: {
      tags: ['Documents - Retention'],
      summary: 'List retention policies (document.read)',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'Retention policies list' },
      },
    },
    post: {
      tags: ['Documents - Retention'],
      summary: 'Create retention policy (document.manage)',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['name', 'documentType', 'retentionYears'],
              properties: {
                name: { type: 'string', example: 'Tax Document Retention Rule' },
                documentType: { type: 'string', example: 'PAYROLL_DOCUMENT' },
                retentionYears: { type: 'integer', example: 8 },
                actionOnExpiry: { type: 'string', example: 'AUTO_ARCHIVE' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Policy created' },
      },
    },
  },
  '/api/v1/documents/expiry/alerts': {
    get: {
      tags: ['Documents - Expiry'],
      summary: 'Get documents approaching expiry (document.read)',
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: 'Expiring documents alert report' },
      },
    },
  },
  '/api/v1/documents/signatures/verify/{hash}': {
    get: {
      tags: ['Documents - Signatures'],
      summary: 'Public digital signature verification API',
      parameters: [
        { name: 'hash', in: 'path', required: true, schema: { type: 'string' } },
      ],
      responses: {
        200: { description: 'Signature verification result' },
      },
    },
  },
  '/api/v1/documents/{id}': {
    get: {
      tags: ['Documents - DMS'],
      summary: 'Get document details by ID (document.read)',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
      ],
      responses: {
        200: { description: 'Document retrieved' },
      },
    },
    patch: {
      tags: ['Documents - DMS'],
      summary: 'Update document metadata (document.manage)',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                title: { type: 'string' },
                classification: { type: 'string' },
                description: { type: 'string' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Document updated' },
      },
    },
    delete: {
      tags: ['Documents - DMS'],
      summary: 'Delete document (document.manage)',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
      ],
      responses: {
        200: { description: 'Document deleted' },
      },
    },
  },
  '/api/v1/documents/{id}/versions': {
    get: {
      tags: ['Documents - Versions'],
      summary: 'List document version history (document.read)',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
      ],
      responses: {
        200: { description: 'Versions list' },
      },
    },
    post: {
      tags: ['Documents - Versions'],
      summary: 'Create a new major/minor version (document.write)',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['fileUrl', 'fileSize'],
              properties: {
                isMajor: { type: 'boolean', example: false },
                fileUrl: { type: 'string', example: 'https://cdn.nexus-ai.io/docs/v1-1.pdf' },
                fileSize: { type: 'integer', example: 1048576 },
                changeSummary: { type: 'string', example: 'Updated annual increment terms' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Version created' },
      },
    },
  },
  '/api/v1/documents/{id}/versions/rollback': {
    post: {
      tags: ['Documents - Versions'],
      summary: 'Rollback document to historical version (document.manage)',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['targetVersion'],
              properties: {
                targetVersion: { type: 'string', example: '1.0' },
                reason: { type: 'string', example: 'Reverting unauthorized edit' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Rollback successful' },
      },
    },
  },
  '/api/v1/documents/{id}/approvals/submit': {
    post: {
      tags: ['Documents - Approvals'],
      summary: 'Submit document for approval (document.write)',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['approverId'],
              properties: {
                approverId: { type: 'string' },
                approverRole: { type: 'string', example: 'LEGAL_COUNSEL' },
                comments: { type: 'string', example: 'Please review legal indemnity clause' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Submitted for approval' },
      },
    },
  },
  '/api/v1/documents/{id}/approvals/{approvalId}/review': {
    post: {
      tags: ['Documents - Approvals'],
      summary: 'Review and approve or reject document (document.approve)',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        { name: 'approvalId', in: 'path', required: true, schema: { type: 'string' } },
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['action'],
              properties: {
                action: { type: 'string', enum: ['APPROVED', 'REJECTED'] },
                comments: { type: 'string', example: 'Approved for distribution' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Approval decision recorded' },
      },
    },
  },
  '/api/v1/documents/{id}/signatures': {
    post: {
      tags: ['Documents - Signatures'],
      summary: 'Digitally sign a document (document.sign)',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
      ],
      requestBody: {
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                ipAddress: { type: 'string', example: '192.168.1.1' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Document signed' },
      },
    },
  },
  '/api/v1/documents/{id}/retention/legal-hold': {
    patch: {
      tags: ['Documents - Retention'],
      summary: 'Apply or release legal hold on document (document.manage)',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['isLegalHold', 'reason'],
              properties: {
                isLegalHold: { type: 'boolean', example: true },
                reason: { type: 'string', example: 'Pending compliance audit inquiry' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Legal hold updated' },
      },
    },
  },
  '/api/v1/documents/{id}/comments': {
    post: {
      tags: ['Documents - Comments'],
      summary: 'Add collaboration comment on document (document.write)',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['commentText'],
              properties: {
                commentText: { type: 'string', example: 'Please review page 2 severance term' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Comment added' },
      },
    },
  },
  '/api/v1/documents/{id}/shares': {
    post: {
      tags: ['Documents - Shares'],
      summary: 'Create secure shared link for document (document.write)',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['sharedWithEmail'],
              properties: {
                sharedWithEmail: { type: 'string', example: 'external.auditor@kpmg.com' },
                accessLevel: { type: 'string', example: 'VIEW' },
                expiresInDays: { type: 'integer', example: 7 },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Document shared' },
      },
    },
  },
};
