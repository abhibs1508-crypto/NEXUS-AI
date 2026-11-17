import { TrainingEvent, TrainingAttendance, Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import {
  CreateTrainingEventDto,
  RecordTrainingAttendanceDto,
  TrainingEventFilterQuery,
  TrainingEventWithDetails,
  UpdateTrainingEventDto,
} from './training-events.types';

export class TrainingEventsRepository {
  public async createEvent(
    organizationId: string,
    data: CreateTrainingEventDto
  ): Promise<TrainingEvent> {
    return prisma.trainingEvent.create({
      data: {
        organizationId,
        courseId: data.courseId,
        title: data.title,
        description: data.description,
        eventType: data.eventType ?? 'INSTRUCTOR_LED',
        instructorId: data.instructorId,
        instructorName: data.instructorName,
        location: data.location,
        meetingUrl: data.meetingUrl,
        startTime: new Date(data.startTime),
        endTime: new Date(data.endTime),
        capacity: data.capacity ?? 30,
        isCompliance: data.isCompliance ?? false,
        status: 'SCHEDULED',
      },
      include: {
        course: true,
      },
    });
  }

  public async findEventById(organizationId: string, id: string): Promise<TrainingEventWithDetails | null> {
    return prisma.trainingEvent.findFirst({
      where: { id, organizationId },
      include: {
        course: true,
        instructor: {
          select: {
            employeeCode: true,
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
        attendances: {
          include: {
            employee: {
              select: {
                employeeCode: true,
                user: { select: { firstName: true, lastName: true, email: true } },
              },
            },
          },
        },
      },
    });
  }

  public async updateEvent(
    _organizationId: string,
    id: string,
    data: UpdateTrainingEventDto
  ): Promise<TrainingEvent> {
    return prisma.trainingEvent.update({
      where: { id },
      data: {
        ...(data.title && { title: data.title }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.eventType && { eventType: data.eventType }),
        ...(data.instructorId !== undefined && { instructorId: data.instructorId }),
        ...(data.instructorName !== undefined && { instructorName: data.instructorName }),
        ...(data.location !== undefined && { location: data.location }),
        ...(data.meetingUrl !== undefined && { meetingUrl: data.meetingUrl }),
        ...(data.startTime && { startTime: new Date(data.startTime) }),
        ...(data.endTime && { endTime: new Date(data.endTime) }),
        ...(data.capacity && { capacity: data.capacity }),
        ...(data.status && { status: data.status }),
        ...(data.isCompliance !== undefined && { isCompliance: data.isCompliance }),
      },
      include: {
        course: true,
      },
    });
  }

  public async listEvents(
    organizationId: string,
    filters: TrainingEventFilterQuery
  ): Promise<{ events: TrainingEvent[]; total: number }> {
    const page = filters.page ?? 1;
    const limit = filters.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.TrainingEventWhereInput = {
      organizationId,
      ...(filters.eventType && { eventType: filters.eventType }),
      ...(filters.status && { status: filters.status }),
      ...(filters.isCompliance !== undefined && { isCompliance: filters.isCompliance }),
      ...(filters.startDate && { startTime: { gte: new Date(filters.startDate) } }),
      ...(filters.endDate && { endTime: { lte: new Date(filters.endDate) } }),
    };

    const [events, total] = await Promise.all([
      prisma.trainingEvent.findMany({
        where,
        skip,
        take: limit,
        orderBy: { startTime: 'asc' },
        include: {
          course: true,
          _count: { select: { attendances: true } },
        },
      }),
      prisma.trainingEvent.count({ where }),
    ]);

    return { events, total };
  }

  public async registerEmployee(
    trainingEventId: string,
    employeeId: string
  ): Promise<TrainingAttendance> {
    return prisma.$transaction(async (tx) => {
      const attendance = await tx.trainingAttendance.create({
        data: {
          trainingEventId,
          employeeId,
          status: 'REGISTERED',
        },
      });

      await tx.trainingEvent.update({
        where: { id: trainingEventId },
        data: { enrolledCount: { increment: 1 } },
      });

      return attendance;
    });
  }

  public async recordAttendance(
    trainingEventId: string,
    data: RecordTrainingAttendanceDto
  ): Promise<TrainingAttendance> {
    return prisma.trainingAttendance.upsert({
      where: {
        trainingEventId_employeeId: {
          trainingEventId,
          employeeId: data.employeeId,
        },
      },
      update: {
        status: data.status,
        feedbackRating: data.feedbackRating,
        feedbackNotes: data.feedbackNotes,
        attendedMinutes: data.attendedMinutes ?? 0,
      },
      create: {
        trainingEventId,
        employeeId: data.employeeId,
        status: data.status,
        feedbackRating: data.feedbackRating,
        feedbackNotes: data.feedbackNotes,
        attendedMinutes: data.attendedMinutes ?? 0,
      },
    });
  }

  public async findAttendance(
    trainingEventId: string,
    employeeId: string
  ): Promise<TrainingAttendance | null> {
    return prisma.trainingAttendance.findUnique({
      where: {
        trainingEventId_employeeId: {
          trainingEventId,
          employeeId,
        },
      },
    });
  }
}

export const trainingEventsRepository = new TrainingEventsRepository();
