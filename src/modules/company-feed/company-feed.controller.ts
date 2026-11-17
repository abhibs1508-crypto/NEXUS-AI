import { Request, Response } from 'express';
import { companyFeedService } from './company-feed.service';
import { addReactionSchema, createFeedCommentSchema, createFeedPostSchema } from './company-feed.validation';

export class CompanyFeedController {
  public createPost = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const userId = req.user!.userId;
    const validated = createFeedPostSchema.parse(req.body);

    const post = await companyFeedService.createPost(orgId, userId, validated);
    res.status(201).json({
      success: true,
      data: post,
    });
  };

  public getPostById = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const post = await companyFeedService.getPostById(orgId, req.params.id);
    res.json({
      success: true,
      data: post,
    });
  };

  public listPosts = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const query = {
      feedType: req.query.feedType as any,
      departmentId: req.query.departmentId as string,
      groupId: req.query.groupId as string,
      isPinned: req.query.isPinned ? req.query.isPinned === 'true' : undefined,
      page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
      limit: req.query.limit ? parseInt(req.query.limit as string, 10) : 20,
    };

    const result = await companyFeedService.listPosts(orgId, query);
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

  public addComment = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const userId = req.user!.userId;
    const validated = createFeedCommentSchema.parse(req.body);

    const comment = await companyFeedService.addComment(orgId, req.params.id, userId, validated);
    res.status(201).json({
      success: true,
      data: comment,
    });
  };

  public toggleReaction = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const userId = req.user!.userId;
    const validated = addReactionSchema.parse(req.body);

    const result = await companyFeedService.toggleReaction(orgId, req.params.id, userId, validated.reactionType);
    res.json({
      success: true,
      data: result,
    });
  };

  public deletePost = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const userId = req.user!.userId;
    await companyFeedService.deletePost(orgId, req.params.id, userId);
    res.json({
      success: true,
      message: 'Post deleted successfully',
    });
  };
}

export const companyFeedController = new CompanyFeedController();
