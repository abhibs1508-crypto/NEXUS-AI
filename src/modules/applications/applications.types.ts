import { ApplicationStageType } from '@prisma/client';

export interface CreateApplicationInput {
  candidateId: string;
  requisitionId: string;
  jobPostingId?: string;
  rating?: number;
}

export interface AdvanceApplicationStageInput {
  stageType: ApplicationStageType;
  stageName?: string;
  notes?: string;
}

export interface RejectApplicationInput {
  rejectionReason: string;
  notes?: string;
}

export interface ApplicationFilterQuery {
  page?: number;
  limit?: number;
  requisitionId?: string;
  candidateId?: string;
  stage?: ApplicationStageType;
  status?: string;
}
