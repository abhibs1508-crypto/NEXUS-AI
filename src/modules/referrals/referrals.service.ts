import { AppError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { candidatesRepository } from '../candidates/candidates.repository';
import { jobPostingsService } from '../job-postings/job-postings.service';
import { ReferralsRepository, referralsRepository } from './referrals.repository';
import { CreateReferralInput, ReferralFilterQuery, UpdateReferralBonusInput } from './referrals.types';

export class ReferralsService {
  constructor(private readonly repository: ReferralsRepository = referralsRepository) {}

  public async submitReferral(
    organizationId: string,
    referrerEmployeeId: string,
    input: CreateReferralInput,
    actorUserId?: string
  ) {
    await jobPostingsService.getJobPostingById(organizationId, input.jobPostingId);

    const referral = await this.repository.create(organizationId, referrerEmployeeId, input);

    // If candidate doesn't exist, create candidate with REFERRAL source
    const existingCandidate = await candidatesRepository.findByEmail(
      organizationId,
      input.candidateEmail
    );
    if (!existingCandidate) {
      const names = input.candidateName.split(' ');
      const firstName = names[0];
      const lastName = names.slice(1).join(' ') || 'Candidate';
      await candidatesRepository.create(organizationId, {
        firstName,
        lastName,
        email: input.candidateEmail,
        phone: input.candidatePhone,
        resumeUrl: input.resumeUrl,
        source: 'REFERRAL',
        referredById: referrerEmployeeId,
      });
    }

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'referral.submitted',
      resource: 'employee_referrals',
      resourceId: referral.id,
      newValue: { candidateName: input.candidateName, jobPostingId: input.jobPostingId },
    });

    return referral;
  }

  public async getReferralById(organizationId: string, id: string) {
    const referral = await this.repository.findById(organizationId, id);
    if (!referral) {
      throw AppError.notFound(ErrorCode.REFERRAL_NOT_FOUND, `Referral with id '${id}' not found.`);
    }
    return referral;
  }

  public async updateReferralBonus(
    organizationId: string,
    id: string,
    input: UpdateReferralBonusInput,
    actorUserId?: string
  ) {
    await this.getReferralById(organizationId, id);

    const updated = await this.repository.updateBonus(organizationId, id, input);

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'referral_bonus.updated',
      resource: 'employee_referrals',
      resourceId: id,
      newValue: input,
    });

    return updated;
  }

  public async listReferrals(organizationId: string, query: ReferralFilterQuery) {
    return this.repository.findMany(organizationId, query);
  }
}

export const referralsService = new ReferralsService();
