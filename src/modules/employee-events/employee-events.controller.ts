import { Request, Response } from 'express';
import { employeeEventsService } from './employee-events.service';
import { createCompanyEventSchema, submitEventFeedbackSchema } from './employee-events.validation';

export class EmployeeEventsController {
  public createEvent = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const userId = req.user!.userId;
    const validated = createCompanyEventSchema.parse(req.body);

    const event = await employeeEventsService.createEvent(orgId, userId, validated);
    res.status(201).json({
      success: true,
      data: event,
    });
  };

  public listEvents = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const query = {
      eventType: req.query.eventType as any,
      status: req.query.status as any,
      upcomingOnly: req.query.upcomingOnly !== undefined ? req.query.upcomingOnly === 'true' : undefined,
      page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
      limit: req.query.limit ? parseInt(req.query.limit as string, 10) : 20,
    };

    const result = await employeeEventsService.listEvents(orgId, query);
    res.json({
      success: true,
      data: result.items,
      pagination: {
        total: result.total,
        page: query.page,
        limit: query.limit,
      },
    });
  };

  public getEventById = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const event = await employeeEventsService.getEventById(orgId, req.params.id);
    res.json({
      success: true,
      data: event,
    });
  };

  public register = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const userId = req.user!.userId;

    const registration = await employeeEventsService.register(orgId, req.params.id, userId);
    res.status(201).json({
      success: true,
      data: registration,
    });
  };

  public markAttendance = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const userId = req.body.userId || req.user!.userId;

    const registration = await employeeEventsService.markAttendance(orgId, req.params.id, userId);
    res.json({
      success: true,
      data: registration,
    });
  };

  public submitFeedback = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const userId = req.user!.userId;
    const validated = submitEventFeedbackSchema.parse(req.body);

    const registration = await employeeEventsService.submitFeedback(orgId, req.params.id, userId, validated);
    res.json({
      success: true,
      data: registration,
    });
  };
}

export const employeeEventsController = new EmployeeEventsController();
