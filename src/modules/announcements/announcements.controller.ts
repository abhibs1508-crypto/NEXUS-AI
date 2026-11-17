import { Request, Response } from 'express';
import { announcementsService } from './announcements.service';
import { createAnnouncementSchema, updateAnnouncementSchema } from './announcements.validation';

export class AnnouncementsController {
  public create = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const userId = req.user!.userId;
    const validated = createAnnouncementSchema.parse(req.body);

    const announcement = await announcementsService.create(orgId, userId, validated);
    res.status(201).json({
      success: true,
      data: announcement,
    });
  };

  public getById = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const announcement = await announcementsService.getById(orgId, req.params.id);
    res.json({
      success: true,
      data: announcement,
    });
  };

  public list = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const query = {
      status: req.query.status as any,
      priority: req.query.priority as any,
      targetScope: req.query.targetScope as string,
      isPinned: req.query.isPinned ? req.query.isPinned === 'true' : undefined,
      page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
      limit: req.query.limit ? parseInt(req.query.limit as string, 10) : 20,
    };

    const result = await announcementsService.list(orgId, query);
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

  public update = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const userId = req.user!.userId;
    const validated = updateAnnouncementSchema.parse(req.body);

    const announcement = await announcementsService.update(orgId, req.params.id, userId, validated);
    res.json({
      success: true,
      data: announcement,
    });
  };

  public acknowledge = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const userId = req.user!.userId;
    const result = await announcementsService.acknowledge(orgId, req.params.id, userId);
    res.json({
      success: true,
      data: result,
    });
  };

  public read = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const userId = req.user!.userId;
    const result = await announcementsService.markAsRead(orgId, req.params.id, userId);
    res.json({
      success: true,
      data: result,
    });
  };

  public delete = async (req: Request, res: Response): Promise<void> => {
    const orgId = req.user!.organizationId;
    const userId = req.user!.userId;
    await announcementsService.delete(orgId, req.params.id, userId);
    res.json({
      success: true,
      message: 'Announcement deleted successfully',
    });
  };
}

export const announcementsController = new AnnouncementsController();
