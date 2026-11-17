import { OfferStatus } from '@prisma/client';

export interface CreateOfferInput {
  applicationId: string;
  baseSalary: number;
  variableBonus?: number;
  signingBonus?: number;
  stockOptions?: number;
  currency?: string;
  designationTitle: string;
  targetJoiningDate: Date | string;
  expiryDate: Date | string;
  offerLetterUrl?: string;
  departmentHeadId?: string;
  financeDirectorId?: string;
  hrDirectorId?: string;
  vpTalentId?: string;
}

export interface ApproveOfferInput {
  status: 'APPROVED' | 'REJECTED';
  comments?: string;
}

export interface RespondOfferInput {
  status: 'ACCEPTED' | 'DECLINED';
  comments?: string;
}

export interface OfferFilterQuery {
  page?: number;
  limit?: number;
  status?: OfferStatus;
  applicationId?: string;
}
