import { RequisitionStatus, WorkplaceType } from '@prisma/client';

export interface CreateRequisitionInput {
  title: string;
  departmentId: string;
  designationId?: string;
  hiringManagerId: string;
  headcount?: number;
  employmentType?: string;
  workplaceType?: WorkplaceType;
  minSalary?: number;
  maxSalary?: number;
  currency?: string;
  targetStartDate?: Date | string;
  jobDescription?: string;
  skillsRequired?: string[];
}

export interface UpdateRequisitionInput {
  title?: string;
  departmentId?: string;
  designationId?: string;
  hiringManagerId?: string;
  headcount?: number;
  employmentType?: string;
  workplaceType?: WorkplaceType;
  minSalary?: number;
  maxSalary?: number;
  currency?: string;
  status?: RequisitionStatus;
  rejectionReason?: string;
  targetStartDate?: Date | string;
  jobDescription?: string;
  skillsRequired?: string[];
}

export interface RequisitionFilterQuery {
  page?: number;
  limit?: number;
  status?: RequisitionStatus;
  departmentId?: string;
  hiringManagerId?: string;
  search?: string;
}
