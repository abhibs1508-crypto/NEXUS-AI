import { ApplicationStageType } from '@prisma/client';
import { AppError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { candidatesRepository } from '../candidates/candidates.repository';
import { CandidateMatchEngine } from '../recruitment-engines/candidate-match.engine';
import { requisitionsService } from '../requisitions/requisitions.service';
import { ApplicationsRepository, applicationsRepository } from './applications.repository';
import {
  AdvanceApplicationStageInput,
  ApplicationFilterQuery,
  CreateApplicationInput,
  RejectApplicationInput,
} from './applications.types';

const STAGE_ORDER: Record<ApplicationStageType, number> = {
  SOURCED: 0,
  APPLIED: 1,
  SCREENING: 2,
  ASSESSMENT: 3,
  INTERVIEW: 4,
  OFFER: 5,
  HIRED: 6,
  REJECTED: 99,
  WITHDRAWN: 98,
};

export class ApplicationsService {
  constructor(private readonly repository: ApplicationsRepository = applicationsRepository) {}

  public async createApplication(
    organizationId: string,
    input: CreateApplicationInput,
    actorUserId?: string,
    actorName?: string
  ) {
    const candidate = await candidatesRepository.findById(organizationId, input.candidateId);
    if (!candidate) {
      throw AppError.notFound(
        ErrorCode.CANDIDATE_NOT_FOUND,
        `Candidate with id '${input.candidateId}' not found.`
      );
    }

    const requisition = await requisitionsService.getRequisitionById(
      organizationId,
      input.requisitionId
    );

    const existing = await this.repository.findByCandidateAndRequisition(
      organizationId,
      input.candidateId,
      input.requisitionId
    );
    if (existing) {
      throw AppError.conflict(
        ErrorCode.APPLICATION_ALREADY_EXISTS,
        `Candidate has already applied for requisition '${requisition.requisitionNumber}'.`
      );
    }

    // Evaluate Candidate Match Engine
    const candidateSkills = (candidate.skills as string[]) ?? [];
    const requiredSkills = (requisition.skillsRequired as string[]) ?? [];
    const matchAnalysis = CandidateMatchEngine.calculateMatch({
      candidateSkills,
      candidateExperienceYears: candidate.experienceYears,
      candidateTitle: candidate.currentTitle,
      candidateSummary: candidate.summary,
      requiredSkills,
      jobTitle: requisition.title,
    });

    const applicationNumber = await this.repository.generateApplicationNumber(organizationId);
    const application = await this.repository.create(
      organizationId,
      applicationNumber,
      matchAnalysis.matchScore,
      input
    );

    // Update candidate match score & timeline
    await candidatesRepository.update(organizationId, candidate.id, {
      matchScore: matchAnalysis.matchScore,
      status: 'SCREENING',
    });

    await candidatesRepository.addActivity(
      organizationId,
      candidate.id,
      'APPLICATION_SUBMITTED',
      actorUserId,
      actorName,
      'APPLICANT',
      `Applied for ${requisition.title} (${requisition.requisitionNumber}). Match score: ${matchAnalysis.matchScore}%.`,
      { applicationId: application.id, matchScore: matchAnalysis.matchScore }
    );

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'application.created',
      resource: 'applications',
      resourceId: application.id,
      newValue: { applicationNumber, candidateId: candidate.id, requisitionId: requisition.id },
    });

    return application;
  }

  public async getApplicationById(organizationId: string, id: string) {
    const application = await this.repository.findById(organizationId, id);
    if (!application) {
      throw AppError.notFound(
        ErrorCode.APPLICATION_NOT_FOUND,
        `Application with id '${id}' not found.`
      );
    }
    return application;
  }

  public async advanceStage(
    organizationId: string,
    id: string,
    input: AdvanceApplicationStageInput,
    actorUserId?: string,
    actorName?: string
  ) {
    const app = await this.getApplicationById(organizationId, id);

    if (app.status === 'REJECTED' || app.status === 'WITHDRAWN') {
      throw AppError.badRequest(
        ErrorCode.INVALID_STAGE_TRANSITION,
        `Cannot advance an application with status '${app.status}'.`
      );
    }

    const nextIndex = STAGE_ORDER[input.stageType] ?? app.stageIndex + 1;
    const stageName = input.stageName ?? input.stageType.replace(/_/g, ' ');

    const updated = await this.repository.advanceStage(
      organizationId,
      id,
      input.stageType,
      stageName,
      nextIndex,
      actorUserId,
      input.notes
    );

    // Timeline record
    await candidatesRepository.addActivity(
      organizationId,
      app.candidateId,
      'STAGE_CHANGED',
      actorUserId,
      actorName,
      'RECRUITER',
      `Advanced to stage '${input.stageType}'.`,
      { previousStage: app.currentStage, newStage: input.stageType }
    );

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'application.stage_advanced',
      resource: 'applications',
      resourceId: id,
      newValue: { stageType: input.stageType, stageIndex: nextIndex },
    });

    return updated;
  }

  public async rejectApplication(
    organizationId: string,
    id: string,
    input: RejectApplicationInput,
    actorUserId?: string,
    actorName?: string
  ) {
    const app = await this.getApplicationById(organizationId, id);

    const updated = await this.repository.reject(
      organizationId,
      id,
      input.rejectionReason,
      input.notes
    );

    await candidatesRepository.addActivity(
      organizationId,
      app.candidateId,
      'APPLICATION_REJECTED',
      actorUserId,
      actorName,
      'RECRUITER',
      `Application rejected. Reason: ${input.rejectionReason}`,
      { applicationId: id, rejectionReason: input.rejectionReason }
    );

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'application.rejected',
      resource: 'applications',
      resourceId: id,
      newValue: { rejectionReason: input.rejectionReason },
    });

    return updated;
  }

  public async listApplications(organizationId: string, query: ApplicationFilterQuery) {
    return this.repository.findMany(organizationId, query);
  }

  public async getPipelineBoard(organizationId: string, requisitionId?: string) {
    return this.repository.getPipelineBoard(organizationId, requisitionId);
  }
}

export const applicationsService = new ApplicationsService();
