export type EmploymentType =
  | 'FULL_TIME'
  | 'PART_TIME'
  | 'CONTRACT'
  | 'INTERN'
  | 'CONSULTANT';

export type EmployeeStatus =
  | 'ACTIVE'
  | 'ON_LEAVE'
  | 'PROBATION'
  | 'NOTICE_PERIOD'
  | 'TERMINATED'
  | 'RESIGNED';

export type SkillLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT';

export interface EmployeeSkill {
  id: string;
  employeeId: string;
  skillName: string;
  skillLevel: SkillLevel | string;
  createdAt?: string;
  updatedAt?: string;
}

export interface EmployeeDocument {
  id: string;
  employeeId: string;
  documentType: string;
  fileUrl: string;
  fileName?: string;
  uploadedAt: string;
}

export interface EmployeeAsset {
  id: string;
  employeeId: string;
  assetName: string;
  assetSerial: string;
  assignedDate: string;
}

export interface Employee {
  id: string;
  organizationId: string;
  userId: string;
  employeeCode: string;
  departmentId: string | null;
  teamId: string | null;
  designationId: string | null;
  managerId: string | null;
  joiningDate: string;
  employmentType: EmploymentType | string;
  status: EmployeeStatus | string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    status: string;
    avatarUrl?: string;
    phone?: string;
  };
  department: {
    id: string;
    name: string;
  } | null;
  team: {
    id: string;
    name: string;
  } | null;
  designation: {
    id: string;
    title: string;
    level: number;
  } | null;
  manager: {
    id: string;
    employeeCode: string;
    firstName: string;
    lastName: string;
  } | null;
  skills?: EmployeeSkill[];
  documents?: EmployeeDocument[];
  assets?: EmployeeAsset[];
  directReportsCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Department {
  id: string;
  organizationId: string;
  parentDepartmentId: string | null;
  name: string;
  description: string | null;
  status: 'ACTIVE' | 'INACTIVE' | 'ARCHIVED' | string;
  parentDepartment?: {
    id: string;
    name: string;
  } | null;
  subDepartments?: {
    id: string;
    name: string;
    status: string;
  }[];
  counts?: {
    teams: number;
    employees: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Team {
  id: string;
  organizationId: string;
  departmentId: string;
  name: string;
  description: string | null;
  teamLeadId: string | null;
  status: 'ACTIVE' | 'INACTIVE' | 'ARCHIVED' | string;
  department?: {
    id: string;
    name: string;
  };
  teamLead?: {
    id: string;
    employeeCode: string;
    firstName: string;
    lastName: string;
  } | null;
  counts?: {
    employees: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Designation {
  id: string;
  organizationId: string;
  title: string;
  level: number;
  description: string | null;
  departmentMapping?: string;
  careerBand?: string;
  counts?: {
    employees: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface OrganizationStructureNode {
  id: string;
  name: string;
  type: 'department' | 'team';
  headcount: number;
  leadName?: string;
  children?: OrganizationStructureNode[];
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: PaginationMeta;
}

export interface ListEmployeesParams {
  page?: number;
  limit?: number;
  search?: string;
  departmentId?: string;
  teamId?: string;
  designationId?: string;
  status?: string;
  employmentType?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface CreateEmployeeInput {
  userId?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  departmentId?: string | null;
  teamId?: string | null;
  designationId?: string | null;
  managerId?: string | null;
  joiningDate: string;
  employmentType?: EmploymentType;
  status?: EmployeeStatus;
}

export interface CreateDepartmentInput {
  name: string;
  description?: string;
  parentDepartmentId?: string | null;
  status?: string;
}

export interface CreateTeamInput {
  departmentId: string;
  name: string;
  description?: string;
  teamLeadId?: string | null;
  status?: string;
}

export interface CreateDesignationInput {
  title: string;
  level?: number;
  description?: string;
}
