import { Prisma, PrismaClient } from '@prisma/client';
import { prisma as defaultPrisma } from '../../config/database';
import { AddCandidateToPoolInput, CreateTalentPoolInput, TalentPoolFilterQuery } from './talent-pools.types';

export class TalentPoolsRepository {
  constructor(private readonly prisma: PrismaClient = defaultPrisma) {}

  public async create(organizationId: string, input: CreateTalentPoolInput) {
    return this.prisma.talentPool.create({
      data: {
        organizationId,
        name: input.name,
        description: input.description,
        tags: input.tags ? (input.tags as Prisma.InputJsonValue) : undefined,
      },
    });
  }

  public async findByName(organizationId: string, name: string) {
    return this.prisma.talentPool.findUnique({
      where: {
        organizationId_name: { organizationId, name },
      },
    });
  }

  public async findById(organizationId: string, id: string) {
    return this.prisma.talentPool.findFirst({
      where: { id, organizationId },
      include: {
        members: {
          include: {
            candidate: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                currentTitle: true,
                currentCompany: true,
                skills: true,
                status: true,
              },
            },
          },
          orderBy: { addedAt: 'desc' },
        },
      },
    });
  }

  public async addMember(poolId: string, input: AddCandidateToPoolInput) {
    const [member] = await this.prisma.$transaction([
      this.prisma.talentPoolMember.upsert({
        where: {
          poolId_candidateId: { poolId, candidateId: input.candidateId },
        },
        update: { notes: input.notes },
        create: {
          poolId,
          candidateId: input.candidateId,
          notes: input.notes,
        },
      }),
      this.prisma.talentPool.update({
        where: { id: poolId },
        data: { candidateCount: { increment: 1 } },
      }),
    ]);
    return member;
  }

  public async removeMember(poolId: string, candidateId: string) {
    return this.prisma.$transaction([
      this.prisma.talentPoolMember.delete({
        where: {
          poolId_candidateId: { poolId, candidateId },
        },
      }),
      this.prisma.talentPool.update({
        where: { id: poolId },
        data: { candidateCount: { decrement: 1 } },
      }),
    ]);
  }

  public async findMany(organizationId: string, query: TalentPoolFilterQuery) {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 20));
    const skip = (page - 1) * limit;

    const where: Prisma.TalentPoolWhereInput = {
      organizationId,
      ...(query.search && {
        OR: [{ name: { contains: query.search } }, { description: { contains: query.search } }],
      }),
    };

    const [total, items] = await Promise.all([
      this.prisma.talentPool.count({ where }),
      this.prisma.talentPool.findMany({
        where,
        skip,
        take: limit,
        orderBy: { name: 'asc' },
        include: {
          _count: { select: { members: true } },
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

export const talentPoolsRepository = new TalentPoolsRepository();
