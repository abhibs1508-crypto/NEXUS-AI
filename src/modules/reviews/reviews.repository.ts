import {
  ManagerReview,
  PerformanceReview,
  PrismaClient,
  ReviewCycle,
  SelfAssessment,
} from '@prisma/client';
import { prisma as defaultPrisma } from '../../config/database';
import {
  CreateReviewCycleDto,
  SubmitManagerReviewDto,
  SubmitSelfAssessmentDto,
} from './reviews.types';

export type PerformanceReviewWithRelations = PerformanceReview & {
  reviewCycle: ReviewCycle;
  employee: {
    id: string;
    employeeCode: string;
    user: {
      firstName: string;
      lastName: string;
    };
  };
  manager: {
    id: string;
    employeeCode: string;
    user: {
      firstName: string;
      lastName: string;
    };
  };
  selfAssessment?: SelfAssessment | null;
  managerReview?: ManagerReview | null;
};

export class ReviewsRepository {
  constructor(private readonly prisma: PrismaClient = defaultPrisma) {}

  public async createCycle(
    organizationId: string,
    data: CreateReviewCycleDto
  ): Promise<ReviewCycle> {
    return this.prisma.reviewCycle.create({
      data: {
        organizationId,
        name: data.name,
        reviewType: data.reviewType,
        startDate: new Date(data.startDate),
        endDate: new Date(data.endDate),
        status: 'DRAFT',
      },
    });
  }

  public async findCycles(organizationId: string): Promise<
    (ReviewCycle & {
      _count: { reviews: number };
      reviews: { status: string }[];
    })[]
  > {
    return this.prisma.reviewCycle.findMany({
      where: { organizationId },
      include: {
        _count: {
          select: { reviews: true },
        },
        reviews: {
          select: { status: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  public async findCycleById(
    organizationId: string,
    id: string
  ): Promise<ReviewCycle | null> {
    return this.prisma.reviewCycle.findFirst({
      where: { id, organizationId },
    });
  }

  public async updateCycleStatus(
    _organizationId: string,
    id: string,
    status: string
  ): Promise<ReviewCycle> {
    return this.prisma.reviewCycle.update({
      where: { id },
      data: { status },
    });
  }

  public async getActiveEmployeesWithManagers(
    organizationId: string
  ): Promise<{ id: string; managerId: string | null }[]> {
    return this.prisma.employee.findMany({
      where: { organizationId, status: 'ACTIVE' },
      select: { id: true, managerId: true },
    });
  }

  public async createPerformanceReviewsBatch(
    data: {
      organizationId: string;
      reviewCycleId: string;
      employeeId: string;
      managerId: string;
      status: string;
    }[]
  ): Promise<void> {
    await this.prisma.performanceReview.createMany({
      data,
      skipDuplicates: true,
    });
  }

  public async findReviewById(
    organizationId: string,
    id: string
  ): Promise<PerformanceReviewWithRelations | null> {
    return this.prisma.performanceReview.findFirst({
      where: { id, organizationId },
      include: {
        reviewCycle: true,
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
        manager: {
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
        selfAssessment: true,
        managerReview: true,
      },
    });
  }

  public async createSelfAssessment(
    organizationId: string,
    reviewId: string,
    employeeId: string,
    data: SubmitSelfAssessmentDto
  ): Promise<SelfAssessment> {
    return this.prisma.selfAssessment.create({
      data: {
        organizationId,
        reviewId,
        employeeId,
        achievements: data.achievements,
        challenges: data.challenges,
        learning: data.learning,
        improvements: data.improvements,
        futureGoals: data.futureGoals,
      },
    });
  }

  public async createManagerReview(
    organizationId: string,
    reviewId: string,
    managerId: string,
    data: SubmitManagerReviewDto
  ): Promise<ManagerReview> {
    return this.prisma.managerReview.create({
      data: {
        organizationId,
        reviewId,
        managerId,
        rating: data.rating,
        strengths: data.strengths,
        weaknesses: data.weaknesses,
        recommendations: data.recommendations,
        promotionRecommended: data.promotionRecommended ?? false,
      },
    });
  }

  public async updateReviewStatusAndRating(
    _organizationId: string,
    id: string,
    status: string,
    overallRating?: number
  ): Promise<void> {
    await this.prisma.performanceReview.update({
      where: { id },
      data: {
        status,
        ...(overallRating !== undefined ? { overallRating } : {}),
      },
    });
  }
}

export const reviewsRepository = new ReviewsRepository();
