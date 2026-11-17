import { ReferralBonusStatus } from '@prisma/client';

export interface CreateReferralInput {
  jobPostingId: string;
  candidateName: string;
  candidateEmail: string;
  candidatePhone?: string;
  relationship?: string;
  resumeUrl?: string;
  notes?: string;
}

export interface UpdateReferralBonusInput {
  bonusAmount?: number;
  bonusStatus: ReferralBonusStatus;
}

export interface ReferralFilterQuery {
  page?: number;
  limit?: number;
  jobPostingId?: string;
  referrerId?: string;
  bonusStatus?: ReferralBonusStatus;
}
