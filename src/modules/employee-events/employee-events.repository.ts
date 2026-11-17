import { CompanyEvent, EventRegistration, Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { CreateCompanyEventDto, ListEventsQuery, SubmitEventFeedbackDto } from './employee-events.types';

export class EmployeeEventsRepository {
  public async createEvent(
    organizationId: string,
    organizerId: string,
    data: CreateCompanyEventDto
  ): Promise<CompanyEvent> {
    return prisma.companyEvent.create({
      data: {
        organizationId,
        organizerId,
        title: data.title,
        description: data.description,
        eventType: data.eventType || 'TOWN_HALL',
        status: 'SCHEDULED',
        location: data.location,
        isVirtual: data.isVirtual !== undefined ? data.isVirtual : true,
        meetingUrl: data.meetingUrl,
        startsAt: new Date(data.startsAt),
        endsAt: new Date(data.endsAt),
        capacity: data.capacity,
        workflowInstanceId: data.workflowInstanceId,
      },
    });
  }

  public async findEventById(organizationId: string, id: string): Promise<any> {
    return prisma.companyEvent.findFirst({
      where: { id, organizationId },
      include: {
        registrations: true,
      },
    });
  }

  public async findEvents(
    organizationId: string,
    query: ListEventsQuery
  ): Promise<{ items: any[]; total: number }> {
    const now = new Date();
    const where: Prisma.CompanyEventWhereInput = {
      organizationId,
      ...(query.eventType ? { eventType: query.eventType } : {}),
      ...(query.status ? { status: query.status } : {}),
      ...(query.upcomingOnly ? { startsAt: { gte: now } } : {}),
    };

    const page = query.page && query.page > 0 ? query.page : 1;
    const limit = query.limit && query.limit > 0 ? query.limit : 20;
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      prisma.companyEvent.findMany({
        where,
        skip,
        take: limit,
        orderBy: { startsAt: 'asc' },
        include: { registrations: true },
      }),
      prisma.companyEvent.count({ where }),
    ]);

    return { items, total };
  }

  public async registerUser(eventId: string, userId: string): Promise<EventRegistration> {
    return prisma.$transaction(async (tx) => {
      const reg = await tx.eventRegistration.create({
        data: {
          eventId,
          userId,
          status: 'REGISTERED',
        },
      });

      await tx.companyEvent.update({
        where: { id: eventId },
        data: { registeredCount: { increment: 1 } },
      });

      return reg;
    });
  }

  public async markAttendance(eventId: string, userId: string): Promise<EventRegistration> {
    return prisma.$transaction(async (tx) => {
      const reg = await tx.eventRegistration.update({
        where: { eventId_userId: { eventId, userId } },
        data: {
          status: 'ATTENDED',
          attendedAt: new Date(),
        },
      });

      await tx.companyEvent.update({
        where: { id: eventId },
        data: { attendedCount: { increment: 1 } },
      });

      return reg;
    });
  }

  public async submitFeedback(
    eventId: string,
    userId: string,
    dto: SubmitEventFeedbackDto
  ): Promise<EventRegistration> {
    return prisma.eventRegistration.update({
      where: { eventId_userId: { eventId, userId } },
      data: {
        feedbackRating: dto.rating,
        feedbackComments: dto.comments,
      },
    });
  }

  public async isUserRegistered(eventId: string, userId: string): Promise<boolean> {
    const count = await prisma.eventRegistration.count({
      where: { eventId, userId },
    });
    return count > 0;
  }
}

export const employeeEventsRepository = new EmployeeEventsRepository();
