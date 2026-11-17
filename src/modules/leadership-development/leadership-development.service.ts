import { LeadershipDevelopmentProgram, LeadershipProfile, LeadershipProgramParticipant } from '@prisma/client';
import { prisma } from '../../config/database';
import { AppError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { leadershipReadinessEngine, LeadershipReadinessResult } from '../learning-engines/leadership-readiness.engine';
import { leadershipDevelopmentRepository } from './leadership-development.repository';
import {
  CreateLeadershipProgramDto,
  CreateOrUpdateLeadershipProfileDto,
  EvaluateLeadershipReadinessDto,
} from './leadership-development.types';

export class LeadershipDevelopmentService {
  public async createProgram(
    organizationId: string,
    data: CreateLeadershipProgramDto,
    actorUserId: string
  ): Promise<LeadershipDevelopmentProgram> {
    const program = await leadershipDevelopmentRepository.createProgram(organizationId, data);
    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'LEADERSHIP_PROGRAM_CREATED',
      resource: 'LeadershipDevelopmentProgram',
      resourceId: program.id,
      newValue: program,
    });
    return program;
  }

  public async getPrograms(organizationId: string): Promise<LeadershipDevelopmentProgram[]> {
    return leadershipDevelopmentRepository.findPrograms(organizationId);
  }

  public async enrollParticipant(
    organizationId: string,
    programId: string,
    employeeId: string,
    actorUserId: string
  ): Promise<LeadershipProgramParticipant> {
    const program = await leadershipDevelopmentRepository.findProgramById(organizationId, programId);
    if (!program) {
      throw AppError.notFound(ErrorCode.LEADERSHIP_PROGRAM_NOT_FOUND, 'Leadership program not found');
    }

    const existingParticipant = await prisma.leadershipProgramParticipant.findUnique({
      where: {
        programId_employeeId: {
          programId,
          employeeId,
        },
      },
    });

    if (existingParticipant) {
      throw AppError.conflict(ErrorCode.ALREADY_ENROLLED, 'Employee already enrolled in this leadership program');
    }

    const participant = await leadershipDevelopmentRepository.enrollParticipant(programId, employeeId);
    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'LEADERSHIP_PARTICIPANT_ENROLLED',
      resource: 'LeadershipProgramParticipant',
      resourceId: participant.id,
      newValue: participant,
    });
    return participant;
  }

  public async saveProfile(
    organizationId: string,
    data: CreateOrUpdateLeadershipProfileDto,
    actorUserId: string
  ): Promise<LeadershipProfile> {
    const employee = await prisma.employee.findUnique({
      where: { id: data.employeeId },
    });
    if (!employee || employee.organizationId !== organizationId) {
      throw AppError.notFound(ErrorCode.EMPLOYEE_NOT_FOUND, 'Employee not found');
    }

    const profile = await leadershipDevelopmentRepository.saveLeadershipProfile(organizationId, data);
    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'LEADERSHIP_PROFILE_SAVED',
      resource: 'LeadershipProfile',
      resourceId: profile.id,
      newValue: profile,
    });
    return profile;
  }

  public async getProfile(organizationId: string, employeeId: string): Promise<Record<string, unknown>> {
    const profile = await leadershipDevelopmentRepository.findProfileByEmployeeId(organizationId, employeeId);
    if (!profile) {
      throw AppError.notFound(ErrorCode.LEADERSHIP_PROFILE_NOT_FOUND, 'Leadership profile not found for this employee');
    }
    return profile;
  }

  public async evaluateReadiness(
    organizationId: string,
    employeeId: string,
    data: EvaluateLeadershipReadinessDto,
    actorUserId: string
  ): Promise<LeadershipReadinessResult> {
    const employee = await prisma.employee.findUnique({
      where: { id: employeeId },
      include: {
        leadershipProfile: true,
      },
    });

    if (!employee || employee.organizationId !== organizationId) {
      throw AppError.notFound(ErrorCode.EMPLOYEE_NOT_FOUND, 'Employee not found');
    }

    const tenureYears = Number(
      ((Date.now() - new Date(employee.joiningDate).getTime()) / (1000 * 60 * 60 * 24 * 365.25)).toFixed(1)
    );

    const flightRisk = (employee.leadershipProfile?.flightRisk as 'LOW' | 'MEDIUM' | 'HIGH') || 'LOW';

    // Check if enrolled/graduated from any program
    const participant = await prisma.leadershipProgramParticipant.findFirst({
      where: { employeeId },
    });

    const programCompleted = participant?.status === 'GRADUATED';

    const result = leadershipReadinessEngine.evaluateLeadership({
      competencies: {
        strategicThinking: data.strategicThinking,
        peopleManagement: data.peopleManagement,
        conflictResolution: data.conflictResolution,
        deliveryExecution: data.deliveryExecution,
        executiveCommunication: data.executiveCommunication,
      },
      programCompleted,
      capstoneProjectScore: data.capstoneProjectScore ?? participant?.capstoneProjectScore ?? undefined,
      mentorFeedbackRating: data.mentorFeedbackRating,
      tenureYears,
      flightRisk,
    });

    // Update profile in DB
    await leadershipDevelopmentRepository.saveLeadershipProfile(
      organizationId,
      {
        employeeId,
        targetRole: employee.leadershipProfile?.targetRole || 'Leadership Pipeline',
        strengths: result.strengths,
        developmentAreas: result.developmentAreas,
      },
      result.readinessScore,
      result.readinessLevel
    );

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'LEADERSHIP_READINESS_EVALUATED',
      resource: 'LeadershipProfile',
      resourceId: employeeId,
      newValue: { readinessScore: result.readinessScore, readinessLevel: result.readinessLevel },
    });

    return result;
  }

  public async listProfiles(organizationId: string): Promise<LeadershipProfile[]> {
    return leadershipDevelopmentRepository.listProfiles(organizationId);
  }
}

export const leadershipDevelopmentService = new LeadershipDevelopmentService();
