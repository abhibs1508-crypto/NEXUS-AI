import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';

export type AttendanceLogWithRelations = Prisma.AttendanceLogGetPayload<{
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
    shift: {
      select: {
        id: true;
        name: true;
        startTime: true;
        endTime: true;
      };
    };
  };
}>;

const attendanceInclude = {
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
  shift: {
    select: {
      id: true,
      name: true,
      startTime: true,
      endTime: true,
    },
  },
} satisfies Prisma.AttendanceLogInclude;

export class AttendanceRepository {
  public async findAllByOrganization(params: {
    organizationId: string;
    page: number;
    limit: number;
    employeeId?: string;
    shiftId?: string;
    status?: string;
    startDate?: Date;
    endDate?: Date;
    sortBy: 'attendanceDate' | 'workMinutes' | 'createdAt';
    sortOrder: 'asc' | 'desc';
  }): Promise<{ logs: AttendanceLogWithRelations[]; total: number }> {
    const where: Prisma.AttendanceLogWhereInput = {
      organizationId: params.organizationId,
      ...(params.employeeId ? { employeeId: params.employeeId } : {}),
      ...(params.shiftId ? { shiftId: params.shiftId } : {}),
      ...(params.status ? { status: params.status } : {}),
      ...(params.startDate || params.endDate
        ? {
            attendanceDate: {
              ...(params.startDate ? { gte: params.startDate } : {}),
              ...(params.endDate ? { lte: params.endDate } : {}),
            },
          }
        : {}),
    };

    const skip = (params.page - 1) * params.limit;

    const [logs, total] = await prisma.$transaction([
      prisma.attendanceLog.findMany({
        where,
        include: attendanceInclude,
        skip,
        take: params.limit,
        orderBy: { [params.sortBy]: params.sortOrder },
      }),
      prisma.attendanceLog.count({ where }),
    ]);

    return { logs, total };
  }

  public async findByIdAndOrganization(
    id: string,
    organizationId: string
  ): Promise<AttendanceLogWithRelations | null> {
    return prisma.attendanceLog.findFirst({
      where: { id, organizationId },
      include: attendanceInclude,
    });
  }

  public async findByEmployeeAndDate(
    employeeId: string,
    attendanceDate: Date
  ): Promise<AttendanceLogWithRelations | null> {
    return prisma.attendanceLog.findUnique({
      where: {
        employeeId_attendanceDate: {
          employeeId,
          attendanceDate,
        },
      },
      include: attendanceInclude,
    });
  }

  public async findByEmployeeInDateRange(
    organizationId: string,
    employeeId: string,
    startDate: Date,
    endDate: Date
  ): Promise<AttendanceLogWithRelations[]> {
    return prisma.attendanceLog.findMany({
      where: {
        organizationId,
        employeeId,
        attendanceDate: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: attendanceInclude,
      orderBy: { attendanceDate: 'asc' },
    });
  }

  public async create(data: {
    organizationId: string;
    employeeId: string;
    shiftId: string | null;
    attendanceDate: Date;
    checkInAt: Date;
    lateMinutes: number;
    status: string;
    ipAddress?: string | null;
    notes?: string;
  }): Promise<AttendanceLogWithRelations> {
    return prisma.attendanceLog.create({
      data: {
        organizationId: data.organizationId,
        employeeId: data.employeeId,
        shiftId: data.shiftId,
        attendanceDate: data.attendanceDate,
        checkInAt: data.checkInAt,
        lateMinutes: data.lateMinutes,
        status: data.status,
        ipAddress: data.ipAddress ?? null,
        notes: data.notes ?? null,
      },
      include: attendanceInclude,
    });
  }

  public async update(
    id: string,
    data: {
      checkInAt?: Date;
      checkOutAt?: Date;
      workMinutes?: number;
      overtimeMinutes?: number;
      lateMinutes?: number;
      status?: string;
      notes?: string | null;
      regularized?: boolean;
      regularizedBy?: string | null;
      regularizedAt?: Date | null;
    }
  ): Promise<AttendanceLogWithRelations> {
    return prisma.attendanceLog.update({
      where: { id },
      data,
      include: attendanceInclude,
    });
  }
}

export const attendanceRepository = new AttendanceRepository();
