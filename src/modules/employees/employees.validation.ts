import { z } from 'zod';

const employmentTypeEnum = z.enum([
  'FULL_TIME',
  'PART_TIME',
  'CONTRACT',
  'INTERN',
  'CONSULTANT',
]);

const employeeStatusEnum = z.enum([
  'ACTIVE',
  'ON_LEAVE',
  'PROBATION',
  'NOTICE_PERIOD',
  'TERMINATED',
  'RESIGNED',
]);

const skillLevelEnum = z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT']);

export const createEmployeeSchema = z.object({
  body: z.object({
    userId: z.string().uuid('Valid user ID is required').optional(),
    email: z.string().email('Valid corporate email address required').optional(),
    firstName: z.string().min(1, 'First name is required').optional(),
    lastName: z.string().min(1, 'Last name is required').optional(),
    departmentId: z.string().uuid('Invalid department ID').nullable().optional(),
    teamId: z.string().uuid('Invalid team ID').nullable().optional(),
    designationId: z.string().uuid('Invalid designation ID').nullable().optional(),
    managerId: z.string().uuid('Invalid manager employee ID').nullable().optional(),
    joiningDate: z
      .string()
      .or(z.date())
      .refine((val) => !Number.isNaN(new Date(val).getTime()), 'Valid joiningDate is required'),
    employmentType: employmentTypeEnum.optional().default('FULL_TIME'),
    status: employeeStatusEnum.optional().default('ACTIVE'),
  }),
});

export const updateEmployeeSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid employee ID'),
  }),
  body: z.object({
    departmentId: z.string().uuid('Invalid department ID').nullable().optional(),
    teamId: z.string().uuid('Invalid team ID').nullable().optional(),
    designationId: z.string().uuid('Invalid designation ID').nullable().optional(),
    managerId: z.string().uuid('Invalid manager employee ID').nullable().optional(),
    joiningDate: z
      .string()
      .or(z.date())
      .refine((val) => !Number.isNaN(new Date(val).getTime()), 'Valid joiningDate is required')
      .optional(),
    employmentType: employmentTypeEnum.optional(),
    status: employeeStatusEnum.optional(),
  }),
});

export const employeeIdParamSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid employee ID'),
  }),
});

export const listEmployeesQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(20),
    search: z.string().trim().max(150).optional(),
    name: z.string().trim().max(150).optional(),
    employeeCode: z.string().trim().max(32).optional(),
    departmentId: z.string().uuid('Invalid department ID').optional(),
    teamId: z.string().uuid('Invalid team ID').optional(),
    designationId: z.string().uuid('Invalid designation ID').optional(),
    managerId: z.string().uuid('Invalid manager ID').optional(),
    status: employeeStatusEnum.optional(),
    employmentType: employmentTypeEnum.optional(),
    sortBy: z
      .enum(['employeeCode', 'joiningDate', 'createdAt'])
      .optional()
      .default('employeeCode'),
    sortOrder: z.enum(['asc', 'desc']).optional().default('asc'),
  }),
});

export const createEmployeeSkillSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid employee ID'),
  }),
  body: z.object({
    skillName: z.string().trim().min(1, 'Skill name is required').max(100),
    skillLevel: skillLevelEnum,
  }),
});

export const updateEmployeeSkillSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid employee ID'),
    skillId: z.string().uuid('Invalid skill ID'),
  }),
  body: z.object({
    skillName: z.string().trim().min(1).max(100).optional(),
    skillLevel: skillLevelEnum.optional(),
  }),
});

export const employeeSkillParamSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid employee ID'),
    skillId: z.string().uuid('Invalid skill ID'),
  }),
});

export const createEmployeeDocumentSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid employee ID'),
  }),
  body: z.object({
    documentType: z.string().trim().min(1, 'Document type is required').max(100),
    fileUrl: z.string().trim().url('fileUrl must be a valid URL').max(500).optional(),
    fileName: z.string().trim().max(150).optional(),
    fileBase64: z.string().optional(),
  }),
});

export const employeeDocumentParamSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid employee ID'),
    documentId: z.string().uuid('Invalid document ID'),
  }),
});

export const createEmployeeAssetSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid employee ID'),
  }),
  body: z.object({
    assetName: z.string().trim().min(1, 'Asset name is required').max(150),
    assetSerial: z.string().trim().min(1, 'Asset serial is required').max(100),
    assignedDate: z
      .string()
      .or(z.date())
      .refine((val) => !Number.isNaN(new Date(val).getTime()), 'Valid assignedDate is required')
      .optional(),
  }),
});

export const updateEmployeeAssetSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid employee ID'),
    assetId: z.string().uuid('Invalid asset ID'),
  }),
  body: z.object({
    assetName: z.string().trim().min(1).max(150).optional(),
    assetSerial: z.string().trim().min(1).max(100).optional(),
    assignedDate: z
      .string()
      .or(z.date())
      .refine((val) => !Number.isNaN(new Date(val).getTime()), 'Valid assignedDate is required')
      .optional(),
  }),
});

export const employeeAssetParamSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid employee ID'),
    assetId: z.string().uuid('Invalid asset ID'),
  }),
});
