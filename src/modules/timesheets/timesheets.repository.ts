import { Prisma, Timesheet, TimesheetStatus } from '@prisma/client';
import { prisma } from '../../config/database';
import { CreateTimesheetInput, ListTimesheetsQuery } from './timesheets.types';

export class TimesheetsRepository {
  public async create(
    organizationId: string,
    employeeId: string,
    data: CreateTimesheetInput
  ): Promise<Timesheet> {
    const weekStartDate = new Date(data.weekStartDate);
    const weekEndDate = new Date(data.weekEndDate);

    return prisma.$transaction(async (tx) => {
      const timesheet = await tx.timesheet.create({
        data: {
          organizationId,
          employeeId,
          weekStartDate,
          weekEndDate,
          status: 'DRAFT',
        },
      });

      if (data.entries && data.entries.length > 0) {
        for (const entry of data.entries) {
          await tx.timesheetEntry.create({
            data: {
              timesheetId: timesheet.id,
              projectId: entry.projectId,
              taskId: entry.taskId,
              workDate: new Date(entry.workDate),
              hoursWorked: entry.hoursWorked,
              billableHours: entry.billableHours ?? 0,
              description: entry.description,
            },
          });

          // Update task actual hours if taskId is provided
          if (entry.taskId) {
            await tx.task.update({
              where: { id: entry.taskId },
              data: {
                actualHours: { increment: entry.hoursWorked },
              },
            });
          }
        }
      }

      return timesheet;
    });
  }

  public async findById(organizationId: string, id: string) {
    return prisma.timesheet.findFirst({
      where: { id, organizationId },
      include: {
        employee: {
          select: {
            id: true,
            employeeCode: true,
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
        approver: {
          select: {
            id: true,
            employeeCode: true,
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
        entries: {
          include: {
            project: { select: { id: true, name: true, code: true } },
            task: { select: { id: true, title: true, status: true } },
          },
        },
      },
    });
  }

  public async findByEmployeeAndWeek(
    organizationId: string,
    employeeId: string,
    weekStartDate: Date
  ): Promise<Timesheet | null> {
    return prisma.timesheet.findUnique({
      where: {
        organizationId_employeeId_weekStartDate: {
          organizationId,
          employeeId,
          weekStartDate,
        },
      },
    });
  }

  public async list(organizationId: string, query: ListTimesheetsQuery) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.TimesheetWhereInput = {
      organizationId,
      ...(query.employeeId ? { employeeId: query.employeeId } : {}),
      ...(query.status ? { status: query.status } : {}),
      ...(query.startDate ? { weekStartDate: { gte: new Date(query.startDate) } } : {}),
      ...(query.endDate ? { weekEndDate: { lte: new Date(query.endDate) } } : {}),
    };

    const [items, total] = await Promise.all([
      prisma.timesheet.findMany({
        where,
        skip,
        take: limit,
        orderBy: { weekStartDate: 'desc' },
        include: {
          employee: {
            select: {
              id: true,
              employeeCode: true,
              user: { select: { firstName: true, lastName: true, email: true } },
            },
          },
          approver: {
            select: {
              id: true,
              employeeCode: true,
              user: { select: { firstName: true, lastName: true, email: true } },
            },
          },
          entries: {
            include: {
              project: { select: { id: true, name: true, code: true } },
            },
          },
        },
      }),
      prisma.timesheet.count({ where }),
    ]);

    // Compute aggregated totals
    const mapped = items.map((t) => {
      const totalHoursWorked = t.entries.reduce((acc, curr) => acc + curr.hoursWorked, 0);
      const totalBillableHours = t.entries.reduce((acc, curr) => acc + curr.billableHours, 0);
      return {
        ...t,
        totalHoursWorked,
        totalBillableHours,
      };
    });

    return { items: mapped, total, page, limit, totalPages: Math.ceil(total / limit) || 1 };
  }

  public async updateStatus(
    id: string,
    status: TimesheetStatus,
    extraData?: {
      submittedAt?: Date;
      approvedAt?: Date;
      approvedBy?: string;
    }
  ): Promise<Timesheet> {
    return prisma.timesheet.update({
      where: { id },
      data: {
        status,
        ...(extraData?.submittedAt ? { submittedAt: extraData.submittedAt } : {}),
        ...(extraData?.approvedAt ? { approvedAt: extraData.approvedAt } : {}),
        ...(extraData?.approvedBy ? { approvedBy: extraData.approvedBy } : {}),
      },
      include: {
        employee: {
          select: {
            id: true,
            employeeCode: true,
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
        approver: {
          select: {
            id: true,
            employeeCode: true,
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
        entries: true,
      },
    });
  }
}

export const timesheetsRepository = new TimesheetsRepository();
