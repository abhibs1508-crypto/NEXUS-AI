import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';

export type TeamWithRelations = Prisma.TeamGetPayload<{
  include: {
    department: {
      select: { id: true; name: true };
    };
    _count: {
      select: { employees: true };
    };
  };
}>;

const teamInclude = {
  department: {
    select: { id: true, name: true },
  },
  _count: {
    select: { employees: true },
  },
} satisfies Prisma.TeamInclude;

export class TeamsRepository {
  public async findAllByOrganization(params: {
    organizationId: string;
    page: number;
    limit: number;
    search?: string;
    departmentId?: string;
    status?: string;
    sortBy: 'name' | 'createdAt' | 'updatedAt';
    sortOrder: 'asc' | 'desc';
  }): Promise<{ teams: TeamWithRelations[]; total: number }> {
    const where: Prisma.TeamWhereInput = {
      organizationId: params.organizationId,
      ...(params.departmentId ? { departmentId: params.departmentId } : {}),
      ...(params.status ? { status: params.status } : {}),
      ...(params.search
        ? {
            OR: [
              { name: { contains: params.search } },
              { description: { contains: params.search } },
            ],
          }
        : {}),
    };

    const skip = (params.page - 1) * params.limit;

    const [teams, total] = await prisma.$transaction([
      prisma.team.findMany({
        where,
        include: teamInclude,
        orderBy: { [params.sortBy]: params.sortOrder },
        skip,
        take: params.limit,
      }),
      prisma.team.count({ where }),
    ]);

    return { teams, total };
  }

  public async findByIdAndOrganization(
    id: string,
    organizationId: string
  ): Promise<TeamWithRelations | null> {
    return prisma.team.findFirst({
      where: { id, organizationId },
      include: teamInclude,
    });
  }

  public async findByNameInDepartment(params: {
    organizationId: string;
    departmentId: string;
    name: string;
  }): Promise<{ id: string } | null> {
    return prisma.team.findUnique({
      where: {
        organizationId_departmentId_name: {
          organizationId: params.organizationId,
          departmentId: params.departmentId,
          name: params.name,
        },
      },
      select: { id: true },
    });
  }

  public async create(data: {
    organizationId: string;
    departmentId: string;
    name: string;
    description?: string;
    teamLeadId?: string | null;
    status: string;
  }): Promise<TeamWithRelations> {
    return prisma.team.create({
      data: {
        organizationId: data.organizationId,
        departmentId: data.departmentId,
        name: data.name,
        description: data.description,
        teamLeadId: data.teamLeadId ?? null,
        status: data.status,
      },
      include: teamInclude,
    });
  }

  public async update(
    id: string,
    data: {
      departmentId?: string;
      name?: string;
      description?: string | null;
      teamLeadId?: string | null;
      status?: string;
    }
  ): Promise<TeamWithRelations> {
    return prisma.team.update({
      where: { id },
      data,
      include: teamInclude,
    });
  }

  public async delete(id: string): Promise<void> {
    await prisma.team.delete({
      where: { id },
    });
  }
}

export const teamsRepository = new TeamsRepository();
