import { LeadershipDevelopmentProgram, LeadershipProfile, LeadershipProgramParticipant, Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import {
  CreateLeadershipProgramDto,
  CreateOrUpdateLeadershipProfileDto,
} from './leadership-development.types';

export class LeadershipDevelopmentRepository {
  public async createProgram(
    organizationId: string,
    data: CreateLeadershipProgramDto
  ): Promise<LeadershipDevelopmentProgram> {
    return prisma.leadershipDevelopmentProgram.create({
      data: {
        organizationId,
        title: data.title,
        description: data.description,
        cohortName: data.cohortName,
        startDate: new Date(data.startDate),
        endDate: new Date(data.endDate),
        status: data.status ?? 'UPCOMING',
      },
    });
  }

  public async findPrograms(organizationId: string): Promise<LeadershipDevelopmentProgram[]> {
    return prisma.leadershipDevelopmentProgram.findMany({
      where: { organizationId },
      include: {
        _count: { select: { participants: true, profiles: true } },
      },
      orderBy: { startDate: 'desc' },
    });
  }

  public async findProgramById(organizationId: string, id: string): Promise<Record<string, unknown> | null> {
    return prisma.leadershipDevelopmentProgram.findFirst({
      where: { id, organizationId },
      include: {
        participants: {
          include: {
            employee: {
              select: {
                employeeCode: true,
                user: { select: { firstName: true, lastName: true, email: true } },
              },
            },
          },
        },
      },
    });
  }

  public async enrollParticipant(
    programId: string,
    employeeId: string
  ): Promise<LeadershipProgramParticipant> {
    return prisma.leadershipProgramParticipant.create({
      data: {
        programId,
        employeeId,
        status: 'ENROLLED',
      },
      include: {
        program: true,
      },
    });
  }

  public async saveLeadershipProfile(
    organizationId: string,
    data: CreateOrUpdateLeadershipProfileDto,
    readinessScore?: number,
    readinessLevel?: 'READY_NOW' | 'READY_IN_1_YEAR' | 'DEVELOPING' | 'NOT_READY'
  ): Promise<LeadershipProfile> {
    return prisma.leadershipProfile.upsert({
      where: { employeeId: data.employeeId },
      update: {
        targetRole: data.targetRole,
        mentorId: data.mentorId,
        currentProgramId: data.currentProgramId,
        flightRisk: data.flightRisk ?? 'LOW',
        ...(readinessScore !== undefined && { readinessScore }),
        ...(readinessLevel !== undefined && { readinessLevel }),
        strengths: (data.strengths as Prisma.InputJsonValue) ?? undefined,
        developmentAreas: (data.developmentAreas as Prisma.InputJsonValue) ?? undefined,
        lastAssessedAt: new Date(),
      },
      create: {
        organizationId,
        employeeId: data.employeeId,
        targetRole: data.targetRole,
        mentorId: data.mentorId,
        currentProgramId: data.currentProgramId,
        flightRisk: data.flightRisk ?? 'LOW',
        readinessScore: readinessScore ?? 50.0,
        readinessLevel: readinessLevel ?? 'DEVELOPING',
        strengths: (data.strengths as Prisma.InputJsonValue) ?? undefined,
        developmentAreas: (data.developmentAreas as Prisma.InputJsonValue) ?? undefined,
      },
      include: {
        employee: {
          select: {
            employeeCode: true,
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
        mentor: {
          select: {
            employeeCode: true,
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
        program: true,
      },
    });
  }

  public async findProfileByEmployeeId(
    organizationId: string,
    employeeId: string
  ): Promise<Record<string, unknown> | null> {
    return prisma.leadershipProfile.findFirst({
      where: { organizationId, employeeId },
      include: {
        employee: {
          include: {
            user: true,
            designation: true,
            department: true,
          },
        },
        mentor: {
          include: {
            user: true,
          },
        },
        program: true,
      },
    });
  }

  public async listProfiles(organizationId: string): Promise<LeadershipProfile[]> {
    return prisma.leadershipProfile.findMany({
      where: { organizationId },
      include: {
        employee: {
          select: {
            employeeCode: true,
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
        mentor: {
          select: {
            employeeCode: true,
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
        program: true,
      },
      orderBy: { readinessScore: 'desc' },
    });
  }
}

export const leadershipDevelopmentRepository = new LeadershipDevelopmentRepository();
