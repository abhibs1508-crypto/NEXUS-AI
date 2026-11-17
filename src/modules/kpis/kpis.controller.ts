import { Request, Response } from 'express';
import { sendSuccess } from '../../core/utils/response.util';
import { kpisService, KpisService } from './kpis.service';
import { AssignEmployeeKpiDto, CreateKpiTemplateDto, UpdateEmployeeKpiDto } from './kpis.types';

export class KpisController {
  constructor(private readonly service: KpisService = kpisService) {}

  public createTemplate = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const body = req.body as CreateKpiTemplateDto;
    const result = await this.service.createTemplate(organizationId, body);
    sendSuccess(res, 'KPI template created successfully', result, 201);
  };

  public listTemplates = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const result = await this.service.listTemplates(organizationId);
    sendSuccess(res, 'KPI templates retrieved successfully', result);
  };

  public assignEmployeeKpi = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const body = req.body as AssignEmployeeKpiDto;
    const result = await this.service.assignEmployeeKpi(organizationId, body);
    sendSuccess(res, 'KPI assigned to employee successfully', result, 201);
  };

  public getEmployeeKpis = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const { employeeId } = req.params;
    const result = await this.service.getEmployeeKpis(organizationId, employeeId);
    sendSuccess(res, 'Employee KPIs retrieved successfully', result);
  };

  public updateEmployeeKpi = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const { id } = req.params;
    const body = req.body as UpdateEmployeeKpiDto;
    const result = await this.service.updateEmployeeKpi(organizationId, id, body);
    sendSuccess(res, 'Employee KPI updated successfully', result);
  };
}

export const kpisController = new KpisController();
