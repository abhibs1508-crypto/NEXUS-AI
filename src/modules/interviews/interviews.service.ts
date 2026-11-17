import { InterviewRecommendation } from '@prisma/client';
import { AppError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { candidatesRepository } from '../candidates/candidates.repository';
import {
  InterviewConsensusEngine,
  PanelFeedbackInput,
} from '../recruitment-engines/interview-consensus.engine';
import { InterviewsRepository, interviewsRepository } from './interviews.repository';
import {
  InterviewFilterQuery,
  ScheduleInterviewInput,
  SubmitInterviewFeedbackInput,
} from './interviews.types';

export class InterviewsService {
  constructor(private readonly repository: InterviewsRepository = interviewsRepository) {}

  public async scheduleInterview(
    organizationId: string,
    input: ScheduleInterviewInput,
    actorUserId?: string,
    actorName?: string
  ) {
    const start = new Date(input.scheduledStartTime);
    const end = new Date(input.scheduledEndTime);
    if (end <= start) {
      throw AppError.badRequest(
        ErrorCode.VALIDATION_ERROR,
        'scheduledEndTime must be after scheduledStartTime'
      );
    }

    const interview = await this.repository.schedule(organizationId, input);

    // Track activity on candidate timeline
    const candidateId = (interview.application as { candidate?: { id: string } })?.candidate?.id;
    if (candidateId) {
      await candidatesRepository.addActivity(
        organizationId,
        candidateId,
        'INTERVIEW_SCHEDULED',
        actorUserId,
        actorName,
        'RECRUITER',
        `Scheduled Round ${interview.roundNumber} (${interview.roundType}) on ${start.toISOString().split('T')[0]}.`,
        { interviewId: interview.id, roundType: interview.roundType }
      );
    }

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'interview.scheduled',
      resource: 'interview_schedules',
      resourceId: interview.id,
      newValue: {
        applicationId: input.applicationId,
        roundType: input.roundType,
        panelMembersCount: input.panelMemberIds.length,
      },
    });

    return interview;
  }

  public async getInterviewById(organizationId: string, id: string) {
    const interview = await this.repository.findById(organizationId, id);
    if (!interview) {
      throw AppError.notFound(
        ErrorCode.INTERVIEW_NOT_FOUND,
        `Interview with id '${id}' not found.`
      );
    }
    return interview;
  }

  public async submitFeedback(
    organizationId: string,
    interviewId: string,
    panelMemberEmployeeId: string,
    input: SubmitInterviewFeedbackInput,
    actorUserId?: string
  ) {
    const interview = await this.getInterviewById(organizationId, interviewId);

    const feedback = await this.repository.submitFeedback(
      interviewId,
      panelMemberEmployeeId,
      input
    );

    // If all panel members submitted feedback, mark interview as COMPLETED
    const updatedInterview = await this.getInterviewById(organizationId, interviewId);
    if (updatedInterview.feedbacks.length >= updatedInterview.panelMembers.length) {
      await this.repository.updateStatus(interviewId, 'COMPLETED', new Date());

      const candidateId = interview.application?.candidate?.id;
      if (candidateId) {
        await candidatesRepository.addActivity(
          organizationId,
          candidateId,
          'INTERVIEW_COMPLETED',
          actorUserId,
          undefined,
          'INTERVIEW_PANEL',
          `Round ${interview.roundNumber} (${interview.roundType}) completed with all scorecards submitted.`,
          { interviewId }
        );
      }
    }

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'interview_feedback.submitted',
      resource: 'interview_feedbacks',
      resourceId: feedback.id,
      newValue: { recommendation: input.recommendation, overallRating: input.overallRating },
    });

    return feedback;
  }

  public async getConsensus(organizationId: string, interviewId: string) {
    const interview = await this.getInterviewById(organizationId, interviewId);

    const panelInputs: PanelFeedbackInput[] = interview.feedbacks.map((fb) => {
      const panelMember = interview.panelMembers.find((p) => p.employeeId === fb.panelMemberId);
      return {
        panelMemberId: fb.panelMemberId,
        panelMemberName: fb.panelMember.user
          ? `${fb.panelMember.user.firstName} ${fb.panelMember.user.lastName}`
          : undefined,
        isLead: panelMember?.isLead,
        recommendation: fb.recommendation as InterviewRecommendation,
        technicalRating: fb.technicalRating,
        communicationRating: fb.communicationRating,
        problemSolvingRating: fb.problemSolvingRating,
        cultureFitRating: fb.cultureFitRating,
        overallRating: fb.overallRating,
        comments: fb.comments ?? undefined,
      };
    });

    const consensus = InterviewConsensusEngine.evaluateConsensus(panelInputs);

    return {
      interviewId,
      roundNumber: interview.roundNumber,
      roundType: interview.roundType,
      consensus,
      feedbacks: interview.feedbacks,
    };
  }

  public async listInterviews(organizationId: string, query: InterviewFilterQuery) {
    return this.repository.findMany(organizationId, query);
  }
}

export const interviewsService = new InterviewsService();
