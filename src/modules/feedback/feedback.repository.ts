import { FeedbackRequest, FeedbackResponse, PrismaClient } from '@prisma/client';
import { prisma as defaultPrisma } from '../../config/database';
import { CreateFeedbackRequestDto, SubmitFeedbackResponseDto } from './feedback.types';

export type FeedbackRequestWithRelations = FeedbackRequest & {
  employee: {
    id: string;
    employeeCode: string;
    user: {
      firstName: string;
      lastName: string;
    };
  };
  reviewer: {
    id: string;
    employeeCode: string;
    user: {
      firstName: string;
      lastName: string;
    };
  };
  response?: FeedbackResponse | null;
};

export class FeedbackRepository {
  constructor(private readonly prisma: PrismaClient = defaultPrisma) {}

  public async createRequest(
    organizationId: string,
    data: CreateFeedbackRequestDto
  ): Promise<FeedbackRequest> {
    return this.prisma.feedbackRequest.create({
      data: {
        organizationId,
        reviewId: data.reviewId,
        employeeId: data.employeeId,
        reviewerId: data.reviewerId,
        feedbackType: data.feedbackType,
        anonymous: data.anonymous ?? false,
        status: 'REQUESTED',
      },
    });
  }

  public async findRequestById(
    organizationId: string,
    id: string
  ): Promise<FeedbackRequestWithRelations | null> {
    return this.prisma.feedbackRequest.findFirst({
      where: { id, organizationId },
      include: {
        employee: {
          select: {
            id: true,
            employeeCode: true,
            user: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
        },
        reviewer: {
          select: {
            id: true,
            employeeCode: true,
            user: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
        },
        response: true,
      },
    });
  }

  public async createResponse(
    organizationId: string,
    data: SubmitFeedbackResponseDto
  ): Promise<FeedbackResponse> {
    return this.prisma.$transaction(async (tx) => {
      const resp = await tx.feedbackResponse.create({
        data: {
          organizationId,
          feedbackRequestId: data.feedbackRequestId,
          comments: data.comments,
          rating: data.rating,
        },
      });

      await tx.feedbackRequest.update({
        where: { id: data.feedbackRequestId },
        data: { status: 'SUBMITTED' },
      });

      return resp;
    });
  }

  public async findFeedbackByEmployeeId(
    organizationId: string,
    employeeId: string
  ): Promise<FeedbackRequestWithRelations[]> {
    return this.prisma.feedbackRequest.findMany({
      where: {
        organizationId,
        employeeId,
        status: 'SUBMITTED',
        response: { isNot: null },
      },
      include: {
        employee: {
          select: {
            id: true,
            employeeCode: true,
            user: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
        },
        reviewer: {
          select: {
            id: true,
            employeeCode: true,
            user: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
        },
        response: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}

export const feedbackRepository = new FeedbackRepository();
