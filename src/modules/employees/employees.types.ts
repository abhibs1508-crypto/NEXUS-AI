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

export interface EmployeeSkillResponseDto {
  id: string;
  employeeId: string;
  skillName: string;
  skillLevel: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface EmployeeDocumentResponseDto {
  id: string;
  employeeId: string;
  documentType: string;
  fileUrl: string;
  uploadedAt: Date;
}

export interface EmployeeAssetResponseDto {
  id: string;
  employeeId: string;
  assetName: string;
  assetSerial: string;
  assignedDate: Date;
}

export interface EmployeeResponseDto {
  id: string;
  organizationId: string;
  userId: string;
  employeeCode: string;
  departmentId: string | null;
  teamId: string | null;
  designationId: string | null;
  managerId: string | null;
  joiningDate: Date;
  employmentType: string;
  status: string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    status: string;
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
  skills?: EmployeeSkillResponseDto[];
  documents?: EmployeeDocumentResponseDto[];
  assets?: EmployeeAssetResponseDto[];
  directReportsCount?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ReportingTreeNodeDto {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  designationTitle: string | null;
  departmentName: string | null;
  teamName: string | null;
  status: string;
  directReports: ReportingTreeNodeDto[];
}

export interface EmployeeReportingTreeResponseDto {
  employee: ReportingTreeNodeDto;
  managerChain: {
    id: string;
    employeeCode: string;
    firstName: string;
    lastName: string;
    designationTitle: string | null;
  }[];
}

export interface CreateEmployeeDto {
  userId?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  departmentId?: string | null;
  teamId?: string | null;
  designationId?: string | null;
  managerId?: string | null;
  joiningDate: string | Date;
  employmentType?: EmploymentType;
  status?: EmployeeStatus;
}

export interface UpdateEmployeeDto {
  departmentId?: string | null;
  teamId?: string | null;
  designationId?: string | null;
  managerId?: string | null;
  joiningDate?: string | Date;
  employmentType?: EmploymentType;
  status?: EmployeeStatus;
}

export interface ListEmployeesQueryDto {
  page?: number;
  limit?: number;
  search?: string;
  name?: string;
  employeeCode?: string;
  departmentId?: string;
  teamId?: string;
  designationId?: string;
  managerId?: string;
  status?: EmployeeStatus;
  employmentType?: EmploymentType;
  sortBy?: 'employeeCode' | 'joiningDate' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedEmployeesResponseDto {
  items: EmployeeResponseDto[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface CreateEmployeeSkillDto {
  skillName: string;
  skillLevel: SkillLevel;
}

export interface UpdateEmployeeSkillDto {
  skillName?: string;
  skillLevel?: SkillLevel;
}

export interface CreateEmployeeDocumentDto {
  documentType: string;
  fileUrl?: string;
  fileName?: string;
  fileBase64?: string;
}

export interface CreateEmployeeAssetDto {
  assetName: string;
  assetSerial: string;
  assignedDate?: string | Date;
}

export interface UpdateEmployeeAssetDto {
  assetName?: string;
  assetSerial?: string;
  assignedDate?: string | Date;
}
