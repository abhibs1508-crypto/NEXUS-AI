import { Request, Response } from 'express';
import { UnauthorizedError } from '../../core/exceptions/app-error';
import { sendSuccess } from '../../core/utils/response.util';
import { holidaysService, HolidaysService } from './holidays.service';
import {
  CreateHolidayDto,
  ListHolidaysQueryDto,
  UpdateHolidayDto,
} from './holidays.types';

export class HolidaysController {
  constructor(private readonly service: HolidaysService = holidaysService) {}

  private getAuthContext(req: Request): { organizationId: string; userId: string } {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }
    return {
      organizationId: req.user.organizationId,
      userId: req.user.userId,
    };
  }

  public listHolidays = async (req: Request, res: Response): Promise<void> => {
    const { organizationId } = this.getAuthContext(req);
    const query = req.query as unknown as ListHolidaysQueryDto;
    const result = await this.service.listHolidays(organizationId, query);
    sendSuccess(res, 'Holidays retrieved successfully', result);
  };

  public getHolidayById = async (req: Request, res: Response): Promise<void> => {
    const { organizationId } = this.getAuthContext(req);
    const holiday = await this.service.getHolidayById(
      organizationId,
      req.params.id
    );
    sendSuccess(res, 'Holiday retrieved successfully', holiday);
  };

  public createHoliday = async (req: Request, res: Response): Promise<void> => {
    const { organizationId, userId } = this.getAuthContext(req);
    const dto = req.body as CreateHolidayDto;
    const created = await this.service.createHoliday(
      organizationId,
      dto,
      userId
    );
    sendSuccess(res, 'Holiday created successfully', created, 201);
  };

  public updateHoliday = async (req: Request, res: Response): Promise<void> => {
    const { organizationId, userId } = this.getAuthContext(req);
    const dto = req.body as UpdateHolidayDto;
    const updated = await this.service.updateHoliday(
      organizationId,
      req.params.id,
      dto,
      userId
    );
    sendSuccess(res, 'Holiday updated successfully', updated);
  };

  public deleteHoliday = async (req: Request, res: Response): Promise<void> => {
    const { organizationId, userId } = this.getAuthContext(req);
    const result = await this.service.deleteHoliday(
      organizationId,
      req.params.id,
      userId
    );
    sendSuccess(res, 'Holiday deleted successfully', result);
  };

  public getHolidayCalendar = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const { organizationId } = this.getAuthContext(req);
    const yearParam = req.query.year ? Number(req.query.year) : undefined;
    const calendar = await this.service.getHolidayCalendar(
      organizationId,
      yearParam
    );
    sendSuccess(res, 'Holiday calendar retrieved successfully', calendar);
  };
}

export const holidaysController = new HolidaysController();
