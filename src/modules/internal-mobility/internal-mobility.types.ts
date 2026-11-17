import { CareerMoveType } from '@prisma/client';

export interface CreateInternalPostingInput {
  jobPostingId: string;
  minTenureMonths?: number;
  minPerformanceRating?: number;
  requiresManagerApproval?: boolean;
}

export interface SubmitInternalApplicationInput {
  internalPostingId: string;
  coverLetter?: string;
}

export interface ManagerApprovalInput {
  approved: boolean;
  notes?: string;
}

export interface RecordCareerMoveInput {
  employeeId: string;
  moveType: CareerMoveType;
  fromDepartmentId?: string;
  toDepartmentId: string;
  fromDesignationId?: string;
  toDesignationId: string;
  effectiveDate: Date | string;
  notes?: string;
}
