import { Announcement, Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { CreateAnnouncementDto, ListAnnouncementsQuery, UpdateAnnouncementDto } from './announcements.types';

export class AnnouncementsRepository {
  public async create(
    organizationId: string,
    authorId: string,
    data: CreateAnnouncementDto
  ): Promise<Announcement> {
    return prisma.announcement.create({
      data: {
        organizationId,
        authorId,
        title: data.title,
        content: data.content,
        priority: data.priority || 'NORMAL',
        status: data.scheduledAt ? 'SCHEDULED' : 'PUBLISHED',
        isPinned: data.isPinned || false,
        requiresAcknowledgement: data.requiresAcknowledgement || false,
        targetScope: data.targetScope || 'ALL',
        scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : null,
        publishedAt: data.scheduledAt ? null : new Date(),
        expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
        audiences: data.targetIds && data.targetIds.length > 0 ? {
          create: data.targetIds.map((targetId) => ({
            targetType: data.targetScope || 'SPECIFIC',
            targetId,
          })),
        } : undefined,
        attachments: data.attachments && data.attachments.length > 0 ? {
          create: data.attachments.map((att) => ({
            fileName: att.fileName,
            fileUrl: att.fileUrl,
            fileSize: att.fileSize,
            fileType: att.fileType,
          })),
        } : undefined,
      },
      include: {
        audiences: true,
        attachments: true,
      },
    });
  }

  public async findById(organizationId: string, id: string): Promise<any> {
    return prisma.announcement.findFirst({
      where: { id, organizationId },
      include: {
        audiences: true,
        attachments: true,
      },
    });
  }

  public async findMany(
    organizationId: string,
    query: ListAnnouncementsQuery
  ): Promise<{ items: any[]; total: number }> {
    const where: Prisma.AnnouncementWhereInput = {
      organizationId,
      ...(query.status ? { status: query.status } : {}),
      ...(query.priority ? { priority: query.priority } : {}),
      ...(query.targetScope ? { targetScope: query.targetScope } : {}),
      ...(query.isPinned !== undefined ? { isPinned: query.isPinned } : {}),
    };

    const page = query.page && query.page > 0 ? query.page : 1;
    const limit = query.limit && query.limit > 0 ? query.limit : 20;
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      prisma.announcement.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
        include: {
          audiences: true,
          attachments: true,
        },
      }),
      prisma.announcement.count({ where }),
    ]);

    return { items, total };
  }

  public async update(
    _organizationId: string,
    id: string,
    data: UpdateAnnouncementDto
  ): Promise<Announcement> {
    return prisma.announcement.update({
      where: { id },
      data: {
        ...(data.title ? { title: data.title } : {}),
        ...(data.content ? { content: data.content } : {}),
        ...(data.priority ? { priority: data.priority } : {}),
        ...(data.status ? { status: data.status } : {}),
        ...(data.isPinned !== undefined ? { isPinned: data.isPinned } : {}),
        ...(data.requiresAcknowledgement !== undefined ? { requiresAcknowledgement: data.requiresAcknowledgement } : {}),
        ...(data.targetScope ? { targetScope: data.targetScope } : {}),
        ...(data.expiresAt ? { expiresAt: new Date(data.expiresAt) } : {}),
      },
      include: {
        audiences: true,
        attachments: true,
      },
    });
  }

  public async recordRead(
    _organizationId: string,
    announcementId: string,
    userId: string
  ): Promise<void> {
    await prisma.$transaction([
      prisma.announcement.update({
        where: { id: announcementId },
        data: { readCount: { increment: 1 } },
      }),
      prisma.announcementAudience.create({
        data: {
          announcementId,
          targetType: 'EMPLOYEE',
          userId,
          readAt: new Date(),
        },
      }),
    ]);
  }

  public async recordAcknowledgement(
    _organizationId: string,
    announcementId: string,
    userId: string
  ): Promise<void> {
    await prisma.$transaction([
      prisma.announcement.update({
        where: { id: announcementId },
        data: { acknowledgementCount: { increment: 1 } },
      }),
      prisma.announcementAudience.create({
        data: {
          announcementId,
          targetType: 'EMPLOYEE',
          userId,
          acknowledgedAt: new Date(),
        },
      }),
    ]);
  }

  public async delete(_organizationId: string, id: string): Promise<void> {
    await prisma.announcement.delete({
      where: { id },
    });
  }
}

export const announcementsRepository = new AnnouncementsRepository();
