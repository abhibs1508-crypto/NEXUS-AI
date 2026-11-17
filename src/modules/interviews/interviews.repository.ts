import { InterviewStatus, Prisma, PrismaClient } from '@prisma/client';
import { prisma as defaultPrisma } from '../../config/database';
import {
  InterviewFilterQuery,
  ScheduleInterviewInput,
  SubmitInterviewFeedbackInput,
} from './interviews.types';

export class InterviewsRepository {
  constructor(private readonly prisma: PrismaClient = defaultPrisma) {}

  public async schedule(organizationId: string, input: ScheduleInterviewInput) {
    return this.prisma.interviewSchedule.create({
      data: {
        organizationId,
        applicationId: input.applicationId,
        roundNumber: input.roundNumber ?? 1,
        roundType: input.roundType ?? 'TECHNICAL',
        title: input.title,
        scheduledStartTime: new Date(input.scheduledStartTime),
        scheduledEndTime: new Date(input.scheduledEndTime),
        meetingLink: input.meetingLink,
        meetingLocation: input.meetingLocation,
        notes: input.notes,
        status: 'SCHEDULED',
        panelMembers: {
          create: input.panelMemberIds.map((p) => ({
            employeeId: p.employeeId,
            isLead: p.isLead ?? false,
          })),
        },
      },
      include: {
        panelMembers: {
          include: {
            employee: {
              select: {
                id: true,
                employeeCode: true,
                user: { select: { firstName: true, lastName: true, email: true } },
              },
            },
          },
        },
        application: {
          select: {
            id: true,
            candidate: { select: { id: true, firstName: true, lastName: true, email: true } },
            requisition: { select: { id: true, title: true } },
          },
        },
      },
    });
  }

  public async findById(organizationId: string, id: string) {
    return this.prisma.interviewSchedule.findFirst({
      where: { id, organizationId },
      include: {
        panelMembers: {
          include: {
            employee: {
              select: {
                id: true,
                employeeCode: true,
                user: { select: { firstName: true, lastName: true, email: true } },
              },
            },
          },
        },
        feedbacks: {
          include: {
            panelMember: {
              select: {
                id: true,
                employeeCode: true,
                user: { select: { firstName: true, lastName: true } },
              },
            },
          },
        },
        application: {
          include: {
            candidate: true,
            requisition: true,
            assessments: {
              include: { result: true },
            },
          },
        },
      },
    });
  }

  public async submitFeedback(
    interviewId: string,
    panelMemberId: string,
    input: SubmitInterviewFeedbackInput
  ) {
    return this.prisma.interviewFeedback.upsert({
      where: {
        interviewId_panelMemberId: {
          interviewId,
          panelMemberId,
        },
      },
      update: {
        recommendation: input.recommendation,
        technicalRating: input.technicalRating,
        communicationRating: input.communicationRating,
        problemSolvingRating: input.problemSolvingRating,
        cultureFitRating: input.cultureFitRating,
        overallRating: input.overallRating,
        strengths: input.strengths,
        weaknesses: input.weaknesses,
        comments: input.comments,
        submittedAt: new Date(),
      },
      create: {
        interviewId,
        panelMemberId,
        recommendation: input.recommendation,
        technicalRating: input.technicalRating,
        communicationRating: input.communicationRating,
        problemSolvingRating: input.problemSolvingRating,
        cultureFitRating: input.cultureFitRating,
        overallRating: input.overallRating,
        strengths: input.strengths,
        weaknesses: input.weaknesses,
        comments: input.comments,
      },
    });
  }

  public async updateStatus(id: string, status: InterviewStatus, completedAt?: Date) {
    return this.prisma.interviewSchedule.update({
      where: { id },
      data: {
        status,
        ...(completedAt && { completedAt }),
      },
    });
  }

  public async findMany(organizationId: string, query: InterviewFilterQuery) {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 20));
    const skip = (page - 1) * limit;

    const where: Prisma.InterviewScheduleWhereInput = {
      organizationId,
      ...(query.applicationId && { applicationId: query.applicationId }),
      ...(query.status && { status: query.status }),
      ...(query.roundType && { roundType: query.roundType }),
    };

    const [total, items] = await Promise.all([
      this.prisma.interviewSchedule.count({ where }),
      this.prisma.interviewSchedule.findMany({
        where,
        skip,
        take: limit,
        orderBy: { scheduledStartTime: 'desc' },
        include: {
          application: {
            select: {
              applicationNumber: true,
              candidate: { select: { firstName: true, lastName: true, email: true } },
              requisition: { select: { title: true } },
            },
          },
          panelMembers: {
            include: {
              employee: {
                select: { user: { select: { firstName: true, lastName: true } } },
              },
            },
          },
          _count: { select: { feedbacks: true } },
        },
      }),
    ]);

    return {
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}

export const interviewsRepository = new InterviewsRepository();
