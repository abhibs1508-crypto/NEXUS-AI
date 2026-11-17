import { Designation, PrismaClient, PromotionRecommendation, TalentProfile } from '@prisma/client';
import { prisma as defaultPrisma } from '../../config/database';

export type PromotionRecommendationWithRelations = PromotionRecommendation & {
  employee: {
    id: string;
    employeeCode: string;
    user: {
      firstName: string;
      lastName: string;
    };
  };
  currentDesignation: Designation;
  recommendedDesignation: Designation;
  recommender: {
    id: string;
    employeeCode: string;
    user: {
      firstName: string;
      lastName: string;
    };
  };
};

export class PerformanceRepository {
  constructor(private readonly prisma: PrismaClient = defaultPrisma) {}

  public async createPromotionRecommendation(
    organizationId: string,
    data: {
      employeeId: string;
      currentDesignationId: string;
      recommendedDesignationId: string;
      readinessScore: number;
      recommendedBy: string;
    }
  ): Promise<PromotionRecommendationWithRelations> {
    return this.prisma.promotionRecommendation.create({
      data: {
        organizationId,
        employeeId: data.employeeId,
        currentDesignationId: data.currentDesignationId,
        recommendedDesignationId: data.recommendedDesignationId,
        readinessScore: data.readinessScore,
        status: 'PENDING',
        recommendedBy: data.recommendedBy,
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
        currentDesignation: true,
        recommendedDesignation: true,
        recommender: {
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
      },
    });
  }

  public async findPromotionById(
    organizationId: string,
    id: string
  ): Promise<PromotionRecommendationWithRelations | null> {
    return this.prisma.promotionRecommendation.findFirst({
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
        currentDesignation: true,
        recommendedDesignation: true,
        recommender: {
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
      },
    });
  }

  public async updatePromotionStatus(
    _organizationId: string,
    id: string,
    status: 'APPROVED' | 'REJECTED'
  ): Promise<PromotionRecommendationWithRelations> {
    return this.prisma.promotionRecommendation.update({
      where: { id },
      data: { status },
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
        currentDesignation: true,
        recommendedDesignation: true,
        recommender: {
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
      },
    });
  }

  public async updateEmployeeDesignation(
    _organizationId: string,
    employeeId: string,
    newDesignationId: string
  ): Promise<void> {
    await this.prisma.employee.update({
      where: { id: employeeId },
      data: { designationId: newDesignationId },
    });
  }

  public async findEmployeeWithDesignation(organizationId: string, employeeId: string) {
    return this.prisma.employee.findFirst({
      where: { id: employeeId, organizationId },
      include: {
        designation: true,
      },
    });
  }

  public async findEmployeeByUserIdOrId(
    organizationId: string,
    idOrUserId: string
  ): Promise<{ id: string } | null> {
    return this.prisma.employee.findFirst({
      where: {
        organizationId,
        OR: [{ id: idOrUserId }, { userId: idOrUserId }],
      },
      select: { id: true },
    });
  }

  public async getSummaryAnalytics(organizationId: string): Promise<{
    profiles: (TalentProfile & {
      employee: {
        id: string;
        employeeCode: string;
        department?: { name: string } | null;
        designation?: { title: string } | null;
        user: { firstName: string; lastName: string };
      };
    })[];
    goals: { progressPercentage: number; status: string }[];
    reviews: { status: string }[];
  }> {
    const [profiles, goals, reviews] = await Promise.all([
      this.prisma.talentProfile.findMany({
        where: { organizationId },
        include: {
          employee: {
            select: {
              id: true,
              employeeCode: true,
              department: { select: { name: true } },
              designation: { select: { title: true } },
              user: { select: { firstName: true, lastName: true } },
            },
          },
        },
      }),
      this.prisma.goal.findMany({
        where: { organizationId },
        select: { progressPercentage: true, status: true },
      }),
      this.prisma.performanceReview.findMany({
        where: { organizationId },
        select: { status: true },
      }),
    ]);

    return { profiles, goals, reviews };
  }

  public async findPromotionCandidates(organizationId: string) {
    return this.prisma.talentProfile.findMany({
      where: { organizationId },
      include: {
        employee: {
          select: {
            id: true,
            employeeCode: true,
            department: { select: { name: true } },
            designation: { select: { title: true } },
            user: { select: { firstName: true, lastName: true } },
          },
        },
      },
      orderBy: { performanceScore: 'desc' },
    });
  }
}

export const performanceRepository = new PerformanceRepository();
