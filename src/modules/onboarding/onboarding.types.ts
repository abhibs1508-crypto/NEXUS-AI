import { OnboardingStatus, OnboardingTaskCategory, OnboardingTaskRole, OnboardingTaskStatus } from '@prisma/client';

export interface ConvertCandidateRequestInput {
  candidateId: string;
  applicationId: string;
  departmentId: string;
  designationId?: string;
  managerId?: string;
  joiningDate: Date | string;
  employmentType?: string;
  baseSalary: number;
  totalCompensation?: number;
  buddyId?: string;
  itAdminId?: string;
}

export interface AddOnboardingTaskInput {
  title: string;
  description?: string;
  category?: OnboardingTaskCategory;
  assignedRole?: OnboardingTaskRole;
  assigneeId?: string;
  dueDate: Date | string;
  requiresDocument?: boolean;
  orderIndex?: number;
}

export interface UpdateOnboardingTaskInput {
  status?: OnboardingTaskStatus;
  documentUrl?: string;
}

export interface VerifyOnboardingTaskInput {
  verified: boolean;
  notes?: string;
}

export interface OnboardingFilterQuery {
  page?: number;
  limit?: number;
  status?: OnboardingStatus;
  candidateId?: string;
  employeeId?: string;
}
