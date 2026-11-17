import { CompanyEvent, EventRegistration } from '@prisma/client';
import { BadRequestError, NotFoundError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { employeeEventsRepository, EmployeeEventsRepository } from './employee-events.repository';
import { CreateCompanyEventDto, ListEventsQuery, SubmitEventFeedbackDto } from './employee-events.types';

export class EmployeeEventsService {
  constructor(private readonly repository: EmployeeEventsRepository = employeeEventsRepository) {}

  public async createEvent(
    organizationId: string,
    organizerId: string,
    dto: CreateCompanyEventDto
  ): Promise<CompanyEvent> {
    const event = await this.repository.createEvent(organizationId, organizerId, dto);

    await auditService.record({
      organizationId,
      userId: organizerId,
      action: 'EVENT_CREATED',
      resource: 'CompanyEvent',
      resourceId: event.id,
      newValue: { title: event.title, eventType: event.eventType },
    });

    return event;
  }

  public async getEventById(organizationId: string, id: string): Promise<any> {
    const event = await this.repository.findEventById(organizationId, id);
    if (!event) {
      throw new NotFoundError('Event not found', ErrorCode.EVENT_NOT_FOUND);
    }
    return event;
  }

  public async listEvents(
    organizationId: string,
    query: ListEventsQuery
  ): Promise<{ items: any[]; total: number }> {
    return this.repository.findEvents(organizationId, query);
  }

  public async register(
    organizationId: string,
    eventId: string,
    userId: string
  ): Promise<EventRegistration> {
    const event = await this.getEventById(organizationId, eventId);

    if (event.capacity && event.registeredCount >= event.capacity) {
      throw new BadRequestError('Event has reached maximum capacity');
    }

    const alreadyRegistered = await this.repository.isUserRegistered(eventId, userId);
    if (alreadyRegistered) {
      throw new BadRequestError('Already registered for this event', ErrorCode.EVENT_ALREADY_REGISTERED);
    }

    const registration = await this.repository.registerUser(eventId, userId);

    await auditService.record({
      organizationId,
      userId,
      action: 'EVENT_REGISTERED',
      resource: 'EventRegistration',
      resourceId: registration.id,
      newValue: { eventId },
    });

    return registration;
  }

  public async markAttendance(
    organizationId: string,
    eventId: string,
    userId: string
  ): Promise<EventRegistration> {
    await this.getEventById(organizationId, eventId);
    return this.repository.markAttendance(eventId, userId);
  }

  public async submitFeedback(
    organizationId: string,
    eventId: string,
    userId: string,
    dto: SubmitEventFeedbackDto
  ): Promise<EventRegistration> {
    await this.getEventById(organizationId, eventId);
    return this.repository.submitFeedback(eventId, userId, dto);
  }
}

export const employeeEventsService = new EmployeeEventsService();
