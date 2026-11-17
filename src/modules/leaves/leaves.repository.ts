import { LeaveType, Prisma } from '@prisma/client';
import { prisma } from '../../config/database';

export type LeaveBalanceWithRelations = Prisma.LeaveBalanceGetPayload<{
  include: {
    leaveType: {
      select: {
        id: true;
        name: true;
        code: true;
        isPaid: true;
      };
    };
  };
}>;

export type LeaveRequestWithRelations = Prisma.LeaveRequestGetPayload<{
  include: {
    employee: {
      select: {
        id: true;
        employeeCode: true;
        user: {
          select: {
            firstName: true;
            lastName: true;
          };
        };
      };
    };
    leaveType: {
      select: {
        id: true;
        name: true;
        code: true;
      };
    };
    manager: {
      select: {
        id: true;
        employeeCode: true;
        user: {
          select: {
            firstName: true;
            lastName: true;
          };
        };
      };
    };
  };
}>;

export const leaveBalanceInclude = {
  leaveType: {
    select: {
      id: true,
      name: true,
      code: true,
      isPaid: true,
    },
  },
} satisfies Prisma.LeaveBalanceInclude;

export const leaveRequestInclude = {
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
  leaveType: {
    select: {
      id: true,
      name: true,
      code: true,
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
} satisfies Prisma.LeaveRequestInclude;

export class LeavesRepository {
  // Leave Types
  public async findAllLeaveTypes(organizationId: string): Promise<LeaveType[]> {
    return prisma.leaveType.findMany({
      where: { organizationId },
      orderBy: { code: 'asc' },
    });
  }

  public async findLeaveTypeById(
    id: string,
    organizationId: string
  ): Promise<LeaveType | null> {
    return prisma.leaveType.findFirst({
      where: { id, organizationId },
    });
  }

  public async findLeaveTypeByCode(
    code: string,
    organizationId: string
  ): Promise<LeaveType | null> {
    return prisma.leaveType.findFirst({
      where: { code, organizationId },
    });
  }

  public async createLeaveType(data: {
    organizationId: string;
    name: string;
    code: string;
    description?: string;
    annualQuota: number;
    isPaid: boolean;
    carryForwardAllowed: boolean;
    isActive: boolean;
  }): Promise<LeaveType> {
    return prisma.leaveType.create({
      data: {
        organizationId: data.organizationId,
        name: data.name,
        code: data.code,
        description: data.description ?? null,
        annualQuota: data.annualQuota,
        isPaid: data.isPaid,
        carryForwardAllowed: data.carryForwardAllowed,
        isActive: data.isActive,
      },
    });
  }

  public async updateLeaveType(
    id: string,
    data: {
      name?: string;
      code?: string;
      description?: string | null;
      annualQuota?: number;
      isPaid?: boolean;
      carryForwardAllowed?: boolean;
      isActive?: boolean;
    }
  ): Promise<LeaveType> {
    return prisma.leaveType.update({
      where: { id },
      data,
    });
  }

  public async deleteLeaveType(id: string): Promise<void> {
    await prisma.leaveType.delete({
      where: { id },
    });
  }

  // Leave Balances
  public async findBalance(
    employeeId: string,
    leaveTypeId: string,
    year: number
  ): Promise<LeaveBalanceWithRelations | null> {
    return prisma.leaveBalance.findUnique({
      where: {
        employeeId_leaveTypeId_year: {
          employeeId,
          leaveTypeId,
          year,
        },
      },
      include: leaveBalanceInclude,
    });
  }

  public async findBalancesByEmployee(
    organizationId: string,
    employeeId: string,
    year: number
  ): Promise<LeaveBalanceWithRelations[]> {
    return prisma.leaveBalance.findMany({
      where: { organizationId, employeeId, year },
      include: leaveBalanceInclude,
      orderBy: { leaveType: { code: 'asc' } },
    });
  }

  public async upsertBalance(data: {
    organizationId: string;
    employeeId: string;
    leaveTypeId: string;
    year: number;
    allocatedDays: number;
  }): Promise<LeaveBalanceWithRelations> {
    const existing = await this.findBalance(
      data.employeeId,
      data.leaveTypeId,
      data.year
    );

    if (existing) {
      const availableDays = Math.max(
        0,
        data.allocatedDays - existing.usedDays - existing.pendingDays
      );
      return prisma.leaveBalance.update({
        where: { id: existing.id },
        data: {
          allocatedDays: data.allocatedDays,
          availableDays,
        },
        include: leaveBalanceInclude,
      });
    }

    return prisma.leaveBalance.create({
      data: {
        organizationId: data.organizationId,
        employeeId: data.employeeId,
        leaveTypeId: data.leaveTypeId,
        year: data.year,
        allocatedDays: data.allocatedDays,
        usedDays: 0,
        pendingDays: 0,
        availableDays: data.allocatedDays,
      },
      include: leaveBalanceInclude,
    });
  }

  // Leave Requests
  public async findAllLeaveRequests(params: {
    organizationId: string;
    page: number;
    limit: number;
    employeeId?: string;
    managerId?: string;
    leaveTypeId?: string;
    status?: string;
    startDate?: Date;
    endDate?: Date;
    sortBy: 'startDate' | 'createdAt';
    sortOrder: 'asc' | 'desc';
  }): Promise<{ requests: LeaveRequestWithRelations[]; total: number }> {
    const where: Prisma.LeaveRequestWhereInput = {
      organizationId: params.organizationId,
      ...(params.employeeId ? { employeeId: params.employeeId } : {}),
      ...(params.managerId ? { managerId: params.managerId } : {}),
      ...(params.leaveTypeId ? { leaveTypeId: params.leaveTypeId } : {}),
      ...(params.status ? { status: params.status } : {}),
      ...(params.startDate ? { endDate: { gte: params.startDate } } : {}),
      ...(params.endDate ? { startDate: { lte: params.endDate } } : {}),
    };

    const skip = (params.page - 1) * params.limit;

    const [requests, total] = await prisma.$transaction([
      prisma.leaveRequest.findMany({
        where,
        include: leaveRequestInclude,
        skip,
        take: params.limit,
        orderBy: { [params.sortBy]: params.sortOrder },
      }),
      prisma.leaveRequest.count({ where }),
    ]);

    return { requests, total };
  }

  public async findLeaveRequestById(
    id: string,
    organizationId: string
  ): Promise<LeaveRequestWithRelations | null> {
    return prisma.leaveRequest.findFirst({
      where: { id, organizationId },
      include: leaveRequestInclude,
    });
  }

  public async findLeaveRequestsInDateRange(
    organizationId: string,
    startDate: Date,
    endDate: Date
  ): Promise<LeaveRequestWithRelations[]> {
    return prisma.leaveRequest.findMany({
      where: {
        organizationId,
        status: { in: ['APPROVED', 'PENDING'] },
        startDate: { lte: endDate },
        endDate: { gte: startDate },
      },
      include: leaveRequestInclude,
      orderBy: { startDate: 'asc' },
    });
  }
}

export const leavesRepository = new LeavesRepository();
