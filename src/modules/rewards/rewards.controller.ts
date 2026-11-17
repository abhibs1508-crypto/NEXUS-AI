import { Request, Response } from 'express';
import { rewardsService } from './rewards.service';
import {
  createRewardCatalogItemSchema,
  redeemRewardSchema,
  updateRedemptionStatusSchema,
  updateRewardCatalogItemSchema,
} from './rewards.validation';

export class RewardsController {
  public createCatalogItem = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const validated = createRewardCatalogItemSchema.parse(req.body);

    const item = await rewardsService.createCatalogItem(orgId, validated);
    res.status(201).json({
      success: true,
      data: item,
    });
  };

  public listCatalog = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const query = {
      rewardType: req.query.rewardType as any,
      isActive: req.query.isActive !== undefined ? req.query.isActive === 'true' : undefined,
      page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
      limit: req.query.limit ? parseInt(req.query.limit as string, 10) : 20,
    };

    const result = await rewardsService.listCatalog(orgId, query);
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

  public getCatalogItemById = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const item = await rewardsService.getCatalogItemById(orgId, req.params.id);
    res.json({
      success: true,
      data: item,
    });
  };

  public updateCatalogItem = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const validated = updateRewardCatalogItemSchema.parse(req.body);

    const item = await rewardsService.updateCatalogItem(orgId, req.params.id, validated);
    res.json({
      success: true,
      data: item,
    });
  };

  public getMyWallet = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const userId = req.user!.userId;
    const wallet = await rewardsService.getUserWallet(orgId, userId);
    res.json({
      success: true,
      data: wallet,
    });
  };

  public redeemReward = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const userId = req.user!.userId;
    const validated = redeemRewardSchema.parse(req.body);

    const redemption = await rewardsService.redeemReward(orgId, userId, validated);
    res.status(201).json({
      success: true,
      data: redemption,
    });
  };

  public updateRedemptionStatus = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const reviewerId = req.user!.userId;
    const validated = updateRedemptionStatusSchema.parse(req.body);

    const redemption = await rewardsService.updateRedemptionStatus(orgId, req.params.id, reviewerId, validated);
    res.json({
      success: true,
      data: redemption,
    });
  };
}

export const rewardsController = new RewardsController();
