import { Prisma, PrismaClient } from '@prisma/client';
import { prisma as defaultPrisma } from '../../config/database';
import { CreateReferralInput, ReferralFilterQuery, UpdateReferralBonusInput } from './referrals.types';

export class ReferralsRepository {
  constructor(private readonly prisma: PrismaClient = defaultPrisma) {}

  public async create(organizationId: string, referrerId: string, input: CreateReferralInput) {
    return this.prisma.employeeReferral.create({
      data: {
        organizationId,
        referrerId,
        jobPostingId: input.jobPostingId,
        candidateName: input.candidateName,
        candidateEmail: input.candidateEmail.toLowerCase(),
        candidatePhone: input.candidatePhone,
        relationship: input.relationship,
        resumeUrl: input.resumeUrl,
        notes: input.notes,
        bonusStatus: 'ELIGIBLE',
      },
      include: {
        jobPosting: { select: { id: true, postingCode: true, title: true } },
        referrer: {
          select: {
            id: true,
            employeeCode: true,
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
      },
    });
  }

  public async findById(organizationId: string, id: string) {
    return this.prisma.employeeReferral.findFirst({
      where: { id, organizationId },
      include: {
        jobPosting: true,
        referrer: {
          select: {
            id: true,
            employeeCode: true,
            user: { select: { firstName: true, lastName: true } },
          },
        },
        candidate: { select: { id: true, status: true, convertedEmployeeId: true } },
      },
    });
  }

  public async updateBonus(_organizationId: string, id: string, input: UpdateReferralBonusInput) {
    return this.prisma.employeeReferral.update({
      where: { id },
      data: {
        bonusStatus: input.bonusStatus,
        ...(input.bonusAmount !== undefined && { bonusAmount: input.bonusAmount }),
        ...(input.bonusStatus === 'PAID' && { bonusPaidAt: new Date() }),
      },
    });
  }

  public async findMany(organizationId: string, query: ReferralFilterQuery) {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 20));
    const skip = (page - 1) * limit;

    const where: Prisma.EmployeeReferralWhereInput = {
      organizationId,
      ...(query.jobPostingId && { jobPostingId: query.jobPostingId }),
      ...(query.referrerId && { referrerId: query.referrerId }),
      ...(query.bonusStatus && { bonusStatus: query.bonusStatus }),
    };

    const [total, items] = await Promise.all([
      this.prisma.employeeReferral.count({ where }),
      this.prisma.employeeReferral.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          jobPosting: { select: { id: true, postingCode: true, title: true } },
          referrer: {
            select: {
              id: true,
              employeeCode: true,
              user: { select: { firstName: true, lastName: true } },
            },
          },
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

export const referralsRepository = new ReferralsRepository();
