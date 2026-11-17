import { Request, Response } from 'express';
import { pulseSurveysService } from './pulse-surveys.service';
import { createPulseCampaignSchema, submitPulseResponseSchema } from './pulse-surveys.validation';

export class PulseSurveysController {
  public createCampaign = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const userId = req.user!.userId;
    const validated = createPulseCampaignSchema.parse(req.body);

    const campaign = await pulseSurveysService.createCampaign(orgId, userId, validated);
    res.status(201).json({
      success: true,
      data: campaign,
    });
  };

  public listCampaigns = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const query = {
      isActive: req.query.isActive !== undefined ? req.query.isActive === 'true' : undefined,
      page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
      limit: req.query.limit ? parseInt(req.query.limit as string, 10) : 20,
    };

    const result = await pulseSurveysService.listCampaigns(orgId, query);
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

  public getCampaignById = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const campaign = await pulseSurveysService.getCampaignById(orgId, req.params.id);
    res.json({
      success: true,
      data: campaign,
    });
  };

  public submitResponse = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const userId = req.user!.userId;
    const validated = submitPulseResponseSchema.parse(req.body);

    const response = await pulseSurveysService.submitResponse(orgId, req.params.id, userId, validated);
    res.status(201).json({
      success: true,
      data: response,
    });
  };

  public getAnalytics = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const analytics = await pulseSurveysService.getCampaignAnalytics(orgId, req.params.id);
    res.json({
      success: true,
      data: analytics,
    });
  };
}

export const pulseSurveysController = new PulseSurveysController();
