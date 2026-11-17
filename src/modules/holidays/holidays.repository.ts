import { Holiday, Prisma } from '@prisma/client';
import { prisma } from '../../config/database';

export class HolidaysRepository {
  public async findAllByOrganization(params: {
    organizationId: string;
    page: number;
    limit: number;
    year?: number;
    holidayType?: string;
    isOptional?: boolean;
    search?: string;
    sortBy: 'date' | 'name' | 'createdAt';
    sortOrder: 'asc' | 'desc';
  }): Promise<{ holidays: Holiday[]; total: number }> {
    const startOfYear = params.year
      ? new Date(`${params.year}-01-01T00:00:00.000Z`)
      : undefined;
    const endOfYear = params.year
      ? new Date(`${params.year}-12-31T23:59:59.999Z`)
      : undefined;

    const where: Prisma.HolidayWhereInput = {
      organizationId: params.organizationId,
      ...(params.holidayType ? { holidayType: params.holidayType } : {}),
      ...(params.isOptional !== undefined ? { isOptional: params.isOptional } : {}),
      ...(startOfYear && endOfYear
        ? {
            date: {
              gte: startOfYear,
              lte: endOfYear,
            },
          }
        : {}),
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

    const [holidays, total] = await prisma.$transaction([
      prisma.holiday.findMany({
        where,
        skip,
        take: params.limit,
        orderBy: { [params.sortBy]: params.sortOrder },
      }),
      prisma.holiday.count({ where }),
    ]);

    return { holidays, total };
  }

  public async findByIdAndOrganization(
    id: string,
    organizationId: string
  ): Promise<Holiday | null> {
    return prisma.holiday.findFirst({
      where: { id, organizationId },
    });
  }

  public async findHolidaysInDateRange(
    organizationId: string,
    startDate: Date,
    endDate: Date
  ): Promise<Holiday[]> {
    return prisma.holiday.findMany({
      where: {
        organizationId,
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { date: 'asc' },
    });
  }

  public async create(data: {
    organizationId: string;
    name: string;
    date: Date;
    holidayType: string;
    isOptional: boolean;
    description?: string;
  }): Promise<Holiday> {
    return prisma.holiday.create({
      data: {
        organizationId: data.organizationId,
        name: data.name,
        date: data.date,
        holidayType: data.holidayType,
        isOptional: data.isOptional,
        description: data.description ?? null,
      },
    });
  }

  public async update(
    id: string,
    data: {
      name?: string;
      date?: Date;
      holidayType?: string;
      isOptional?: boolean;
      description?: string | null;
    }
  ): Promise<Holiday> {
    return prisma.holiday.update({
      where: { id },
      data,
    });
  }

  public async delete(id: string): Promise<void> {
    await prisma.holiday.delete({
      where: { id },
    });
  }
}

export const holidaysRepository = new HolidaysRepository();
