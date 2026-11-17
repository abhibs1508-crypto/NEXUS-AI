import { Request, Response } from 'express';
import { socialReactionsService } from './social-reactions.service';

export class SocialReactionsController {
  public getAnalytics = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const analytics = await socialReactionsService.getAnalytics(orgId);
    res.json({
      success: true,
      data: analytics,
    });
  };
}

export const socialReactionsController = new SocialReactionsController();
