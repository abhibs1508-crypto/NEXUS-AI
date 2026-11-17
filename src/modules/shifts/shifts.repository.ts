import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';

export type ShiftWithCounts = Prisma.ShiftGetPayload<{
  include: {
    _count: {
      select: {
        employees: true;
        attendanceLogs: true;
      };
    };
  };
}>;

const shiftInclude = {
  _count: {
    select: {
      employees: true,
      attendanceLogs: true,
    },
  },
} satisfies Prisma.ShiftInclude;

export class ShiftsRepository {
  public async findAllByOrganization(params: {
    organizationId: string;
    page: number;
    limit: number;
    search?: string;
    isActive?: boolean;
    isDefault?: boolean;
    sortBy: 'name' | 'startTime' | 'createdAt';
    sortOrder: 'asc' | 'desc';
  }): Promise<{ shifts: ShiftWithCounts[]; total: number }> {
    const where: Prisma.ShiftWhereInput = {
      organizationId: params.organizationId,
      ...(params.isActive !== undefined ? { isActive: params.isActive } : {}),
      ...(params.isDefault !== undefined ? { isDefault: params.isDefault } : {}),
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

    const [shifts, total] = await prisma.$transaction([
      prisma.shift.findMany({
        where,
        include: shiftInclude,
        skip,
        take: params.limit,
        orderBy: { [params.sortBy]: params.sortOrder },
      }),
      prisma.shift.count({ where }),
    ]);

    return { shifts, total };
  }

  public async findByIdAndOrganization(
    id: string,
    organizationId: string
  ): Promise<ShiftWithCounts | null> {
    return prisma.shift.findFirst({
      where: { id, organizationId },
      include: shiftInclude,
    });
  }

  public async findByNameAndOrganization(
    name: string,
    organizationId: string
  ): Promise<ShiftWithCounts | null> {
    return prisma.shift.findFirst({
      where: { name, organizationId },
      include: shiftInclude,
    });
  }

  public async findDefaultShift(organizationId: string): Promise<ShiftWithCounts | null> {
    return prisma.shift.findFirst({
      where: { organizationId, isDefault: true, isActive: true },
      include: shiftInclude,
    });
  }

  public async unsetDefaultShifts(
    organizationId: string,
    excludeShiftId?: string
  ): Promise<void> {
    await prisma.shift.updateMany({
      where: {
        organizationId,
        isDefault: true,
        ...(excludeShiftId ? { id: { not: excludeShiftId } } : {}),
      },
      data: { isDefault: false },
    });
  }

  public async create(data: {
    organizationId: string;
    name: string;
    description?: string;
    startTime: string;
    endTime: string;
    graceMinutes: number;
    workingDays: string[];
    isDefault: boolean;
    isActive: boolean;
  }): Promise<ShiftWithCounts> {
    return prisma.shift.create({
      data: {
        organizationId: data.organizationId,
        name: data.name,
        description: data.description ?? null,
        startTime: data.startTime,
        endTime: data.endTime,
        graceMinutes: data.graceMinutes,
        workingDays: data.workingDays,
        isDefault: data.isDefault,
        isActive: data.isActive,
      },
      include: shiftInclude,
    });
  }

  public async update(
    id: string,
    data: {
      name?: string;
      description?: string | null;
      startTime?: string;
      endTime?: string;
      graceMinutes?: number;
      workingDays?: string[];
      isDefault?: boolean;
      isActive?: boolean;
    }
  ): Promise<ShiftWithCounts> {
    return prisma.shift.update({
      where: { id },
      data,
      include: shiftInclude,
    });
  }

  public async delete(id: string): Promise<void> {
    await prisma.shift.delete({
      where: { id },
    });
  }

  public async getShiftUtilizationStats(organizationId: string): Promise<
    {
      shift: ShiftWithCounts;
      avgWorkMinutes: number;
      avgLateMinutes: number;
      totalOvertimeMinutes: number;
    }[]
  > {
    const shifts = await prisma.shift.findMany({
      where: { organizationId },
      include: shiftInclude,
      orderBy: { name: 'asc' },
    });

    const results: {
      shift: ShiftWithCounts;
      avgWorkMinutes: number;
      avgLateMinutes: number;
      totalOvertimeMinutes: number;
    }[] = [];

    for (const shift of shifts) {
      const agg = await prisma.attendanceLog.aggregate({
        where: { organizationId, shiftId: shift.id },
        _avg: {
          workMinutes: true,
          lateMinutes: true,
        },
        _sum: {
          overtimeMinutes: true,
        },
      });

      results.push({
        shift,
        avgWorkMinutes: Math.round(agg._avg.workMinutes ?? 0),
        avgLateMinutes: Math.round(agg._avg.lateMinutes ?? 0),
        totalOvertimeMinutes: agg._sum.overtimeMinutes ?? 0,
      });
    }

    return results;
  }
}

export const shiftsRepository = new ShiftsRepository();
