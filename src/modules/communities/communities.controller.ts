import { Request, Response } from 'express';
import { communitiesService } from './communities.service';
import { createCommunityCommentSchema, createCommunityPostSchema, createCommunitySchema } from './communities.validation';

export class CommunitiesController {
  public createCommunity = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const userId = req.user!.userId;
    const validated = createCommunitySchema.parse(req.body);

    const community = await communitiesService.createCommunity(orgId, userId, validated);
    res.status(201).json({
      success: true,
      data: community,
    });
  };

  public listCommunities = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const query = {
      communityType: req.query.communityType as any,
      isPrivate: req.query.isPrivate !== undefined ? req.query.isPrivate === 'true' : undefined,
      page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
      limit: req.query.limit ? parseInt(req.query.limit as string, 10) : 20,
    };

    const result = await communitiesService.listCommunities(orgId, query);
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

  public getCommunityById = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const community = await communitiesService.getCommunityById(orgId, req.params.id);
    res.json({
      success: true,
      data: community,
    });
  };

  public joinCommunity = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const userId = req.user!.userId;

    const member = await communitiesService.joinCommunity(orgId, req.params.id, userId);
    res.status(201).json({
      success: true,
      data: member,
    });
  };

  public leaveCommunity = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const userId = req.user!.userId;

    const result = await communitiesService.leaveCommunity(orgId, req.params.id, userId);
    res.json({
      success: true,
      data: result,
    });
  };

  public createPost = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const userId = req.user!.userId;
    const validated = createCommunityPostSchema.parse(req.body);

    const post = await communitiesService.createPost(orgId, req.params.id, userId, validated);
    res.status(201).json({
      success: true,
      data: post,
    });
  };

  public addComment = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const userId = req.user!.userId;
    const validated = createCommunityCommentSchema.parse(req.body);

    const comment = await communitiesService.addComment(orgId, req.params.id, req.params.postId, userId, validated);
    res.status(201).json({
      success: true,
      data: comment,
    });
  };

  public getHealth = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const health = await communitiesService.getHealthAnalytics(orgId, req.params.id);
    res.json({
      success: true,
      data: health,
    });
  };
}

export const communitiesController = new CommunitiesController();
