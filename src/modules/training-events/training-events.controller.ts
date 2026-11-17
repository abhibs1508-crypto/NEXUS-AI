import { Request, Response } from 'express';
import { sendSuccess } from '../../core/utils/response.util';
import { trainingEventsService } from './training-events.service';
import { TrainingEventFilterQuery } from './training-events.types';

export class TrainingEventsController {
  public async create(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const event = await trainingEventsService.createEvent(orgId, req.body, actorUserId);
    sendSuccess(res, 'Training event scheduled successfully', event, 201);
  }

  public async getById(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const event = await trainingEventsService.getEventById(orgId, req.params.id);
    sendSuccess(res, 'Training event retrieved successfully', event);
  }

  public async update(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const event = await trainingEventsService.updateEvent(orgId, req.params.id, req.body, actorUserId);
    sendSuccess(res, 'Training event updated successfully', event);
  }

  public async list(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const filters = req.query as unknown as TrainingEventFilterQuery;
    const result = await trainingEventsService.listEvents(orgId, filters);
    sendSuccess(res, 'Training events list retrieved successfully', result);
  }

  public async register(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const employeeId = req.body.employeeId || (req.user as unknown as { employeeId?: string }).employeeId || req.user!.userId;
    const attendance = await trainingEventsService.registerEmployee(orgId, req.params.id, employeeId, actorUserId);
    sendSuccess(res, 'Registered for training event successfully', attendance, 201);
  }

  public async recordAttendance(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const attendance = await trainingEventsService.recordAttendance(orgId, req.params.id, req.body, actorUserId);
    sendSuccess(res, 'Training attendance recorded successfully', attendance);
  }

  public async getCalendar(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const startDate = req.query.startDate as string | undefined;
    const endDate = req.query.endDate as string | undefined;
    const events = await trainingEventsService.getCalendar(orgId, startDate, endDate);
    sendSuccess(res, 'Training calendar events retrieved successfully', events);
  }
}

export const trainingEventsController = new TrainingEventsController();
