import { Request, Response } from 'express';
import { sendSuccess } from '../../core/utils/response.util';
import { TimesheetsService, timesheetsService } from './timesheets.service';
import { ListTimesheetsQuery } from './timesheets.types';

export class TimesheetsController {
  constructor(private readonly service: TimesheetsService = timesheetsService) {}

  public create = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const userId = req.user!.userId;
    const timesheet = await this.service.createTimesheet(organizationId, userId, req.body);
    sendSuccess(res, 'Timesheet created successfully', timesheet, 201);
  };

  public getById = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const { id } = req.params;
    const timesheet = await this.service.getTimesheetById(organizationId, id);
    sendSuccess(res, 'Timesheet retrieved successfully', timesheet);
  };

  public list = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const result = await this.service.listTimesheets(
      organizationId,
      req.query as unknown as ListTimesheetsQuery
    );
    sendSuccess(res, 'Timesheets retrieved successfully', result);
  };

  public submit = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const { id } = req.params;
    const submitted = await this.service.submitTimesheet(organizationId, id);
    sendSuccess(res, 'Timesheet submitted successfully for approval', submitted);
  };

  public approve = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const approverUserId = req.user!.userId;
    const { id } = req.params;
    const result = await this.service.approveTimesheet(
      organizationId,
      id,
      approverUserId,
      req.body
    );
    sendSuccess(res, `Timesheet ${req.body.approved ? 'approved' : 'rejected'} successfully`, result);
  };
}

export const timesheetsController = new TimesheetsController();
