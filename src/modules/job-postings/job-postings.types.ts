import { JobPostingStatus, WorkplaceType } from '@prisma/client';

export interface CreateJobPostingInput {
  requisitionId: string;
  title: string;
  description: string;
  requirements?: string;
  benefits?: string;
  location?: string;
  workplaceType?: WorkplaceType;
  employmentType?: string;
  isInternalOnly?: boolean;
  expiresAt?: Date | string;
}

export interface UpdateJobPostingInput {
  title?: string;
  description?: string;
  requirements?: string;
  benefits?: string;
  location?: string;
  workplaceType?: WorkplaceType;
  employmentType?: string;
  status?: JobPostingStatus;
  isPublished?: boolean;
  isInternalOnly?: boolean;
  expiresAt?: Date | string;
}

export interface JobPostingFilterQuery {
  page?: number;
  limit?: number;
  status?: JobPostingStatus;
  isPublished?: boolean;
  isInternalOnly?: boolean;
  search?: string;
}
