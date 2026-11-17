import { Prisma, PrismaClient, TalentProfile } from '@prisma/client';
import { prisma as defaultPrisma } from '../../config/database';
import { AttritionRisk, PromotionReadiness, TalentCategory } from './talent.types';

export type EmployeeIntelligencePayload = Prisma.EmployeeGetPayload<{
  include: {
    user: { select: { firstName: true; lastName: true } };
    department: { select: { name: true } };
    designation: { select: { id: true; title: true } };
    skills: true;
    leaveBalances: true;
    attendanceLogs: true;
    goals: { select: { progressPercentage: true; status: true } };
    employeeKpis: { select: { achievementPercentage: true; weight: true } };
    reviewsReceived: {
      select: {
        overallRating: true;
        selfAssessment: { select: { id: true } };
        managerReview: { select: { rating: true; promotionRecommended: true } };
      };
    };
    feedbackRequestsTarget: {
      include: {
        response: { select: { rating: true } };
      };
    };
  };
}>;

export type TalentProfileWithEmployee = TalentProfile & {
  employee: {
    id: string;
    employeeCode: string;
    department?: { name: string } | null;
    designation?: { title: string } | null;
    user: {
      firstName: string;
      lastName: string;
    };
  };
};

export class TalentRepository {
  constructor(private readonly prisma: PrismaClient = defaultPrisma) {}

  public async findProfileByEmployeeId(
    organizationId: string,
    employeeId: string
  ): Promise<TalentProfileWithEmployee | null> {
    return this.prisma.talentProfile.findFirst({
      where: { organizationId, employeeId },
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
    });
  }

  public async findAllProfiles(
    organizationId: string
  ): Promise<TalentProfileWithEmployee[]> {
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
    });
  }

  public async upsertProfile(
    organizationId: string,
    employeeId: string,
    data: {
      performanceScore: number;
      potentialScore: number;
      talentCategory: TalentCategory;
      attritionRisk: AttritionRisk;
      promotionReadiness: PromotionReadiness;
    }
  ): Promise<TalentProfileWithEmployee> {
    return this.prisma.talentProfile.upsert({
      where: { employeeId },
      update: {
        performanceScore: data.performanceScore,
        potentialScore: data.potentialScore,
        talentCategory: data.talentCategory,
        attritionRisk: data.attritionRisk,
        promotionReadiness: data.promotionReadiness,
      },
      create: {
        organizationId,
        employeeId,
        performanceScore: data.performanceScore,
        potentialScore: data.potentialScore,
        talentCategory: data.talentCategory,
        attritionRisk: data.attritionRisk,
        promotionReadiness: data.promotionReadiness,
      },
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
    });
  }

  public async getEmployeeIntelligenceData(
    organizationId: string,
    employeeId: string
  ): Promise<EmployeeIntelligencePayload | null> {
    return this.prisma.employee.findFirst({
      where: { id: employeeId, organizationId },
      include: {
        user: { select: { firstName: true, lastName: true } },
        department: { select: { name: true } },
        designation: { select: { id: true, title: true } },
        skills: true,
        leaveBalances: true,
        attendanceLogs: {
          take: 30,
          orderBy: { attendanceDate: 'desc' },
        },
        goals: {
          select: { progressPercentage: true, status: true },
        },
        employeeKpis: {
          select: { achievementPercentage: true, weight: true },
        },
        reviewsReceived: {
          select: {
            overallRating: true,
            selfAssessment: { select: { id: true } },
            managerReview: { select: { rating: true, promotionRecommended: true } },
          },
        },
        feedbackRequestsTarget: {
          include: {
            response: { select: { rating: true } },
          },
        },
      },
    }) as Promise<EmployeeIntelligencePayload | null>;
  }

  public async getAllActiveEmployees(organizationId: string) {
    return this.prisma.employee.findMany({
      where: { organizationId, status: 'ACTIVE' },
      select: { id: true },
    });
  }
}

export const talentRepository = new TalentRepository();
