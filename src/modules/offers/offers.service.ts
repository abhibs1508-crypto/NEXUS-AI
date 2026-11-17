import { AppError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { applicationsRepository } from '../applications/applications.repository';
import { auditService } from '../audit/audit.service';
import { candidatesRepository } from '../candidates/candidates.repository';
import { CompensationGuardEngine } from '../recruitment-engines/compensation-guard.engine';
import { OfferAcceptancePredictionEngine } from '../recruitment-engines/offer-acceptance-prediction.engine';
import { ApproverRecord, OfferApprovalEngine } from '../recruitment-engines/offer-approval.engine';
import { OffersRepository, offersRepository } from './offers.repository';
import {
  ApproveOfferInput,
  CreateOfferInput,
  OfferFilterQuery,
  RespondOfferInput,
} from './offers.types';

export class OffersService {
  constructor(private readonly repository: OffersRepository = offersRepository) {}

  public async createOffer(
    organizationId: string,
    input: CreateOfferInput,
    actorUserId?: string
  ) {
    const existing = await this.repository.findByApplicationId(organizationId, input.applicationId);
    if (existing) {
      throw AppError.conflict(
        ErrorCode.VALIDATION_ERROR,
        'An offer has already been drafted or created for this application.'
      );
    }

    const application = await applicationsRepository.findById(organizationId, input.applicationId);
    if (!application) {
      throw AppError.notFound(
        ErrorCode.APPLICATION_NOT_FOUND,
        `Application with id '${input.applicationId}' not found.`
      );
    }

    // 1. Compensation Guard Engine Check
    const compGuard = CompensationGuardEngine.evaluatePackage({
      baseSalary: input.baseSalary,
      variableBonus: input.variableBonus,
      signingBonus: input.signingBonus,
      stockOptions: input.stockOptions,
      requisitionMinSalary: application.requisition.minSalary,
      requisitionMaxSalary: application.requisition.maxSalary,
    });

    if (compGuard.status === 'EXCEEDS_BUDGET_CAP') {
      throw AppError.badRequest(
        ErrorCode.OFFER_EXCEEDS_BUDGET,
        compGuard.violationMessage ?? 'Proposed offer exceeds requisition budget cap.'
      );
    }

    // 2. Offer Acceptance Prediction Engine
    const pipelineDays = Math.max(
      1,
      Math.round(
        (Date.now() - new Date(application.appliedAt).getTime()) / (1000 * 3600 * 24)
      )
    );
    const prediction = OfferAcceptancePredictionEngine.predictAcceptance({
      compaRatio: compGuard.compaRatio,
      candidateSource: application.candidate.source,
      pipelineDays,
      interviewConsensusScore: application.rating ? application.rating * 20 : 75,
    });

    // 3. Dynamic Approval Chain Generation
    const approvalChain = OfferApprovalEngine.buildApprovalChain({
      baseSalary: input.baseSalary,
      totalCompensation: compGuard.totalCompensation,
      isOverBudget: !compGuard.isCompliant,
      variancePercentage: compGuard.variancePercentage,
      hiringManagerId: application.requisition.hiringManagerId,
      departmentHeadId: input.departmentHeadId,
      financeDirectorId: input.financeDirectorId,
      hrDirectorId: input.hrDirectorId,
      vpTalentId: input.vpTalentId,
    });

    const offerNumber = await this.repository.generateOfferNumber(organizationId);
    const offer = await this.repository.create(
      organizationId,
      offerNumber,
      compGuard.totalCompensation,
      prediction.acceptanceProbability,
      input,
      approvalChain
    );

    // Track on candidate timeline
    await candidatesRepository.addActivity(
      organizationId,
      application.candidateId,
      'OFFER_CREATED',
      actorUserId,
      undefined,
      'RECRUITER',
      `Offer drafted for ${input.designationTitle} with base salary of ${input.baseSalary}. Acceptance Probability: ${prediction.acceptanceProbability}%.`,
      { offerId: offer.id, offerNumber, totalCompensation: compGuard.totalCompensation }
    );

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'offer.created',
      resource: 'job_offers',
      resourceId: offer.id,
      newValue: { offerNumber, totalCompensation: compGuard.totalCompensation },
    });

    return {
      offer,
      compensationGuard: compGuard,
      acceptancePrediction: prediction,
    };
  }

  public async getOfferById(organizationId: string, id: string) {
    const offer = await this.repository.findById(organizationId, id);
    if (!offer) {
      throw AppError.notFound(ErrorCode.OFFER_NOT_FOUND, `Offer with id '${id}' not found.`);
    }
    return offer;
  }

  public async approveOffer(
    organizationId: string,
    id: string,
    approverEmployeeId: string,
    input: ApproveOfferInput,
    actorUserId?: string
  ) {
    const offer = await this.getOfferById(organizationId, id);

    if (offer.status !== 'PENDING_APPROVAL' && offer.status !== 'DRAFT') {
      throw AppError.conflict(
        ErrorCode.OFFER_ALREADY_APPROVED,
        `Offer cannot be approved/rejected in status '${offer.status}'.`
      );
    }

    await this.repository.recordApprovalAction(
      id,
      approverEmployeeId,
      input.status,
      input.comments
    );

    const refreshed = await this.getOfferById(organizationId, id);
    const evaluation = OfferApprovalEngine.evaluateApprovalState(
      refreshed.approvals as unknown as ApproverRecord[]
    );

    if (evaluation.isRejected) {
      await this.repository.updateOfferStatus(id, 'DECLINED', undefined, 'Offer rejected by approver');
    } else if (evaluation.isFullyApproved) {
      await this.repository.updateOfferStatus(id, 'APPROVED');
    }

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: input.status === 'APPROVED' ? 'offer.approved' : 'offer.rejected',
      resource: 'job_offers',
      resourceId: id,
      newValue: { approverId: approverEmployeeId, status: input.status, isFullyApproved: evaluation.isFullyApproved },
    });

    return {
      offerId: id,
      approvalStatus: input.status,
      evaluation,
    };
  }

  public async extendOffer(organizationId: string, id: string, actorUserId?: string) {
    const offer = await this.getOfferById(organizationId, id);
    if (offer.status !== 'APPROVED') {
      throw AppError.badRequest(
        ErrorCode.VALIDATION_ERROR,
        `Only approved offers can be extended to candidates. Current status is '${offer.status}'.`
      );
    }

    const updated = await this.repository.updateOfferStatus(id, 'EXTENDED');

    // Advance application stage to OFFER
    await applicationsRepository.advanceStage(
      organizationId,
      offer.applicationId,
      'OFFER',
      'Offer Extended',
      5,
      actorUserId,
      `Offer ${offer.offerNumber} extended to candidate.`
    );

    await candidatesRepository.addActivity(
      organizationId,
      offer.application.candidateId,
      'OFFER_SENT',
      actorUserId,
      undefined,
      'RECRUITER',
      `Offer ${offer.offerNumber} extended to candidate. Valid until ${new Date(offer.expiryDate).toISOString().split('T')[0]}.`,
      { offerId: id }
    );

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'offer.extended',
      resource: 'job_offers',
      resourceId: id,
    });

    return updated;
  }

  public async respondToOffer(
    organizationId: string,
    id: string,
    input: RespondOfferInput,
    actorUserId?: string
  ) {
    const offer = await this.getOfferById(organizationId, id);
    if (offer.status !== 'EXTENDED') {
      throw AppError.badRequest(
        ErrorCode.OFFER_ALREADY_RESPONDED,
        `Cannot respond to offer in status '${offer.status}'. Must be EXTENDED.`
      );
    }

    const updated = await this.repository.updateOfferStatus(
      id,
      input.status,
      input.comments
    );

    // Track on candidate timeline
    const action = input.status === 'ACCEPTED' ? 'OFFER_ACCEPTED' : 'OFFER_REJECTED';
    await candidatesRepository.addActivity(
      organizationId,
      offer.application.candidateId,
      action,
      actorUserId,
      `${offer.application.candidate.firstName} ${offer.application.candidate.lastName}`,
      'CANDIDATE',
      `Candidate marked offer ${offer.offerNumber} as ${input.status}.`,
      { offerId: id, candidateComments: input.comments }
    );

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: input.status === 'ACCEPTED' ? 'offer.accepted' : 'offer.declined',
      resource: 'job_offers',
      resourceId: id,
      newValue: { status: input.status, candidateComments: input.comments },
    });

    return updated;
  }

  public async listOffers(organizationId: string, query: OfferFilterQuery) {
    return this.repository.findMany(organizationId, query);
  }
}

export const offersService = new OffersService();
