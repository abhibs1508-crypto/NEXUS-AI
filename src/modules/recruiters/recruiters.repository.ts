import { Prisma, PrismaClient } from '@prisma/client';
import { prisma as defaultPrisma } from '../../config/database';
import { CreateRecruiterInput, RecordRecruiterMetricsInput, RecruiterFilterQuery } from './recruiters.types';

export class RecruitersRepository {
  constructor(private readonly prisma: PrismaClient = defaultPrisma) {}

  public async create(organizationId: string, input: CreateRecruiterInput) {
    return this.prisma.recruiter.create({
      data: {
        organizationId,
        employeeId: input.employeeId,
        title: input.title ?? 'Talent Acquisition Specialist',
        assignedRequisitions: input.assignedRequisitions ?? 0,
      },
      include: {
        employee: {
          select: {
            id: true,
            employeeCode: true,
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
      },
    });
  }

  public async findByEmployeeId(organizationId: string, employeeId: string) {
    return this.prisma.recruiter.findFirst({
      where: { organizationId, employeeId },
    });
  }

  public async findById(organizationId: string, id: string) {
    return this.prisma.recruiter.findFirst({
      where: { id, organizationId },
      include: {
        employee: {
          select: {
            id: true,
            employeeCode: true,
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
        metrics: { orderBy: { period: 'desc' } },
      },
    });
  }

  public async recordMetrics(recruiterId: string, input: RecordRecruiterMetricsInput) {
    return this.prisma.recruiterMetric.upsert({
      where: {
        recruiterId_period: {
          recruiterId,
          period: input.period,
        },
      },
      update: {
        positionsManaged: input.positionsManaged,
        candidatesReviewed: input.candidatesReviewed,
        interviewsScheduled: input.interviewsScheduled,
        offersReleased: input.offersReleased,
        hiresCompleted: input.hiresCompleted,
        timeToHireDays: input.timeToHireDays,
        offerAcceptanceRate: input.offerAcceptanceRate,
      },
      create: {
        recruiterId,
        period: input.period,
        positionsManaged: input.positionsManaged,
        candidatesReviewed: input.candidatesReviewed,
        interviewsScheduled: input.interviewsScheduled,
        offersReleased: input.offersReleased,
        hiresCompleted: input.hiresCompleted,
        timeToHireDays: input.timeToHireDays,
        offerAcceptanceRate: input.offerAcceptanceRate,
      },
    });
  }

  public async getLeaderboard(organizationId: string, period?: string) {
    const where: Prisma.RecruiterWhereInput = {
      organizationId,
      isActive: true,
    };

    const recruiters = await this.prisma.recruiter.findMany({
      where,
      include: {
        employee: {
          select: {
            id: true,
            employeeCode: true,
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
        metrics: period ? { where: { period } } : { orderBy: { period: 'desc' }, take: 1 },
      },
    });

    return recruiters
      .map((r) => {
        const m = r.metrics[0];
        const hires = m?.hiresCompleted ?? 0;
        const timeToHire = m?.timeToHireDays ?? 0;
        const acceptance = m?.offerAcceptanceRate ?? 0;
        // Leaderboard score: hires * 10 + acceptance * 0.5 - (timeToHire > 0 ? timeToHire * 0.2 : 0)
        const score = Math.round((hires * 10 + acceptance * 0.5 - timeToHire * 0.2) * 10) / 10;
        return {
          recruiterId: r.id,
          employeeId: r.employeeId,
          name: `${r.employee.user.firstName} ${r.employee.user.lastName}`,
          title: r.title,
          assignedRequisitions: r.assignedRequisitions,
          period: m?.period ?? 'Current',
          hiresCompleted: hires,
          timeToHireDays: timeToHire,
          offerAcceptanceRate: acceptance,
          leaderboardScore: score,
        };
      })
      .sort((a, b) => b.leaderboardScore - a.leaderboardScore)
      .map((item, idx) => ({ ...item, rank: idx + 1 }));
  }

  public async findMany(organizationId: string, query: RecruiterFilterQuery) {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 20));
    const skip = (page - 1) * limit;

    const where: Prisma.RecruiterWhereInput = {
      organizationId,
      ...(query.isActive !== undefined && { isActive: query.isActive }),
    };

    const [total, items] = await Promise.all([
      this.prisma.recruiter.count({ where }),
      this.prisma.recruiter.findMany({
        where,
        skip,
        take: limit,
        include: {
          employee: {
            select: {
              id: true,
              employeeCode: true,
              user: { select: { firstName: true, lastName: true, email: true } },
            },
          },
          metrics: { orderBy: { period: 'desc' }, take: 1 },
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

export const recruitersRepository = new RecruitersRepository();
