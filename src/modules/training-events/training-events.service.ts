import { TrainingEvent, TrainingAttendance } from '@prisma/client';
import { AppError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { trainingEventsRepository } from './training-events.repository';
import {
  CreateTrainingEventDto,
  RecordTrainingAttendanceDto,
  TrainingEventFilterQuery,
  TrainingEventWithDetails,
  UpdateTrainingEventDto,
} from './training-events.types';

export class TrainingEventsService {
  public async createEvent(
    organizationId: string,
    data: CreateTrainingEventDto,
    actorUserId: string
  ): Promise<TrainingEvent> {
    if (new Date(data.startTime).getTime() >= new Date(data.endTime).getTime()) {
      throw AppError.badRequest(ErrorCode.VALIDATION_ERROR, 'Start time must be before end time');
    }

    const event = await trainingEventsRepository.createEvent(organizationId, data);
    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'TRAINING_EVENT_CREATED',
      resource: 'TrainingEvent',
      resourceId: event.id,
      newValue: event,
    });
    return event;
  }

  public async getEventById(organizationId: string, id: string): Promise<TrainingEventWithDetails> {
    const event = await trainingEventsRepository.findEventById(organizationId, id);
    if (!event) {
      throw AppError.notFound(ErrorCode.TRAINING_EVENT_NOT_FOUND, 'Training event not found');
    }
    return event;
  }

  public async updateEvent(
    organizationId: string,
    id: string,
    data: UpdateTrainingEventDto,
    actorUserId: string
  ): Promise<TrainingEvent> {
    const existing = await trainingEventsRepository.findEventById(organizationId, id);
    if (!existing) {
      throw AppError.notFound(ErrorCode.TRAINING_EVENT_NOT_FOUND, 'Training event not found');
    }

    const updated = await trainingEventsRepository.updateEvent(organizationId, id, data);
    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'TRAINING_EVENT_UPDATED',
      resource: 'TrainingEvent',
      resourceId: id,
      oldValue: existing,
      newValue: updated,
    });
    return updated;
  }

  public async listEvents(
    organizationId: string,
    filters: TrainingEventFilterQuery
  ): Promise<{ events: TrainingEvent[]; total: number }> {
    return trainingEventsRepository.listEvents(organizationId, filters);
  }

  public async registerEmployee(
    organizationId: string,
    eventId: string,
    employeeId: string,
    actorUserId: string
  ): Promise<TrainingAttendance> {
    const event = await trainingEventsRepository.findEventById(organizationId, eventId);
    if (!event) {
      throw AppError.notFound(ErrorCode.TRAINING_EVENT_NOT_FOUND, 'Training event not found');
    }

    if (event.enrolledCount >= event.capacity) {
      throw AppError.badRequest(ErrorCode.TRAINING_EVENT_FULL, 'Training event has reached maximum capacity');
    }

    const existingAttendance = await trainingEventsRepository.findAttendance(eventId, employeeId);
    if (existingAttendance) {
      throw AppError.conflict(ErrorCode.ALREADY_REGISTERED_FOR_EVENT, 'Employee is already registered for this event');
    }

    const attendance = await trainingEventsRepository.registerEmployee(eventId, employeeId);
    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'TRAINING_EVENT_REGISTERED',
      resource: 'TrainingAttendance',
      resourceId: attendance.id,
      newValue: attendance,
    });
    return attendance;
  }

  public async recordAttendance(
    organizationId: string,
    eventId: string,
    data: RecordTrainingAttendanceDto,
    actorUserId: string
  ): Promise<TrainingAttendance> {
    const event = await trainingEventsRepository.findEventById(organizationId, eventId);
    if (!event) {
      throw AppError.notFound(ErrorCode.TRAINING_EVENT_NOT_FOUND, 'Training event not found');
    }

    const attendance = await trainingEventsRepository.recordAttendance(eventId, data);
    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'TRAINING_ATTENDANCE_RECORDED',
      resource: 'TrainingAttendance',
      resourceId: attendance.id,
      newValue: attendance,
    });
    return attendance;
  }

  public async getCalendar(
    organizationId: string,
    startDate?: string,
    endDate?: string
  ): Promise<TrainingEvent[]> {
    const { events } = await trainingEventsRepository.listEvents(organizationId, {
      startDate,
      endDate,
      limit: 100,
    });
    return events;
  }
}

export const trainingEventsService = new TrainingEventsService();
