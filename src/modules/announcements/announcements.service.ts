import { Announcement } from '@prisma/client';
import { NotFoundError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { announcementsRepository, AnnouncementsRepository } from './announcements.repository';
import { CreateAnnouncementDto, ListAnnouncementsQuery, UpdateAnnouncementDto } from './announcements.types';

export class AnnouncementsService {
  constructor(private readonly repository: AnnouncementsRepository = announcementsRepository) {}

  public async create(
    organizationId: string,
    authorId: string,
    dto: CreateAnnouncementDto
  ): Promise<Announcement> {
    const announcement = await this.repository.create(organizationId, authorId, dto);

    await auditService.record({
      organizationId,
      userId: authorId,
      action: 'ANNOUNCEMENT_CREATED',
      resource: 'Announcement',
      resourceId: announcement.id,
      newValue: announcement,
    });

    if (announcement.status === 'PUBLISHED') {
      await auditService.record({
        organizationId,
        userId: authorId,
        action: 'ANNOUNCEMENT_PUBLISHED',
        resource: 'Announcement',
        resourceId: announcement.id,
        newValue: { status: 'PUBLISHED' },
      });
    }

    return announcement;
  }

  public async getById(organizationId: string, id: string): Promise<Announcement> {
    const announcement = await this.repository.findById(organizationId, id);
    if (!announcement) {
      throw new NotFoundError('Announcement not found', ErrorCode.ANNOUNCEMENT_NOT_FOUND);
    }
    return announcement;
  }

  public async list(
    organizationId: string,
    query: ListAnnouncementsQuery
  ): Promise<{ items: Announcement[]; total: number }> {
    return this.repository.findMany(organizationId, query);
  }

  public async update(
    organizationId: string,
    id: string,
    userId: string,
    dto: UpdateAnnouncementDto
  ): Promise<Announcement> {
    const existing = await this.getById(organizationId, id);
    const updated = await this.repository.update(organizationId, id, dto);

    await auditService.record({
      organizationId,
      userId,
      action: 'ANNOUNCEMENT_UPDATED',
      resource: 'Announcement',
      resourceId: id,
      oldValue: existing,
      newValue: updated,
    });

    return updated;
  }

  public async acknowledge(
    organizationId: string,
    announcementId: string,
    userId: string
  ): Promise<{ acknowledged: boolean }> {
    await this.getById(organizationId, announcementId);
    await this.repository.recordAcknowledgement(organizationId, announcementId, userId);
    return { acknowledged: true };
  }

  public async markAsRead(
    organizationId: string,
    announcementId: string,
    userId: string
  ): Promise<{ read: boolean }> {
    await this.getById(organizationId, announcementId);
    await this.repository.recordRead(organizationId, announcementId, userId);
    return { read: true };
  }

  public async delete(organizationId: string, id: string, userId: string): Promise<void> {
    const existing = await this.getById(organizationId, id);
    await this.repository.delete(organizationId, id);

    await auditService.record({
      organizationId,
      userId,
      action: 'ANNOUNCEMENT_DELETED',
      resource: 'Announcement',
      resourceId: id,
      oldValue: existing,
    });
  }
}

export const announcementsService = new AnnouncementsService();
