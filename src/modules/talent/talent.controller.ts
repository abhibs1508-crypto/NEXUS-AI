import { Request, Response } from 'express';
import { sendSuccess } from '../../core/utils/response.util';
import { talentService, TalentService } from './talent.service';

export class TalentController {
  constructor(private readonly service: TalentService = talentService) {}

  public getNineBoxGrid = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const result = await this.service.getNineBoxGrid(organizationId);
    sendSuccess(res, '9-Box talent grid retrieved successfully', result);
  };

  public getAttritionRiskList = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const result = await this.service.getAttritionRiskList(organizationId);
    sendSuccess(res, 'Attrition risk list retrieved successfully', result);
  };

  public getProfile = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const { employeeId } = req.params;
    const result = await this.service.getProfile(organizationId, employeeId);
    sendSuccess(res, 'Talent profile retrieved successfully', result);
  };

  public calculateProfile = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const { employeeId } = req.params;
    const result = await this.service.calculateEmployeeProfile(organizationId, employeeId);
    sendSuccess(res, 'Talent profile calculated successfully', result);
  };
}

export const talentController = new TalentController();
