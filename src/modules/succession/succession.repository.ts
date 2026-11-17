import { Prisma, PrismaClient, SuccessionReadiness } from '@prisma/client';
import { prisma as defaultPrisma } from '../../config/database';
import { CreateSuccessionPlanInput, SuccessionFilterQuery } from './succession.types';

export class SuccessionRepository {
  constructor(private readonly prisma: PrismaClient = defaultPrisma) {}

  public async create(organizationId: string, input: CreateSuccessionPlanInput) {
    return this.prisma.successionPlan.create({
      data: {
        organizationId,
        designationId: input.designationId,
        currentIncumbentId: input.currentIncumbentId,
        criticality: input.criticality ?? 'HIGH',
        riskOfVacancy: input.riskOfVacancy ?? 'MEDIUM',
        impactOfVacancy: input.impactOfVacancy ?? 'HIGH',
        emergencySuccessorId: input.emergencySuccessorId,
      },
      include: {
        designation: { select: { id: true, title: true } },
        currentIncumbent: {
          select: {
            id: true,
            employeeCode: true,
            user: { select: { firstName: true, lastName: true } },
          },
        },
      },
    });
  }

  public async findByDesignation(organizationId: string, designationId: string) {
    return this.prisma.successionPlan.findUnique({
      where: {
        organizationId_designationId: { organizationId, designationId },
      },
    });
  }

  public async findById(organizationId: string, id: string) {
    return this.prisma.successionPlan.findFirst({
      where: { id, organizationId },
      include: {
        designation: true,
        currentIncumbent: {
          select: {
            id: true,
            employeeCode: true,
            user: { select: { firstName: true, lastName: true, email: true } },
            talentProfile: true,
          },
        },
        emergencySuccessor: {
          select: {
            id: true,
            employeeCode: true,
            user: { select: { firstName: true, lastName: true } },
          },
        },
        candidates: {
          include: {
            employee: {
              select: {
                id: true,
                employeeCode: true,
                joiningDate: true,
                user: { select: { firstName: true, lastName: true, email: true } },
                talentProfile: true,
              },
            },
          },
          orderBy: { readinessScore: 'desc' },
        },
      },
    });
  }

  public async addSuccessorCandidate(
    planId: string,
    employeeId: string,
    readiness: SuccessionReadiness,
    readinessScore: number,
    developmentPlan?: string,
    nominationNotes?: string
  ) {
    return this.prisma.successionCandidate.upsert({
      where: {
        planId_employeeId: { planId, employeeId },
      },
      update: {
        readiness,
        readinessScore,
        developmentPlan,
        nominationNotes,
      },
      create: {
        planId,
        employeeId,
        readiness,
        readinessScore,
        developmentPlan,
        nominationNotes,
      },
      include: {
        employee: {
          select: {
            id: true,
            employeeCode: true,
            user: { select: { firstName: true, lastName: true } },
          },
        },
      },
    });
  }

  public async findMany(organizationId: string, query: SuccessionFilterQuery) {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 20));
    const skip = (page - 1) * limit;

    const where: Prisma.SuccessionPlanWhereInput = {
      organizationId,
      ...(query.criticality && { criticality: query.criticality }),
    };

    const [total, items] = await Promise.all([
      this.prisma.successionPlan.count({ where }),
      this.prisma.successionPlan.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          designation: { select: { id: true, title: true } },
          currentIncumbent: {
            select: {
              id: true,
              employeeCode: true,
              user: { select: { firstName: true, lastName: true } },
            },
          },
          _count: { select: { candidates: true } },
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

export const successionRepository = new SuccessionRepository();
