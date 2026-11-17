import { AnnouncementPriority, AnnouncementStatus } from '@prisma/client';

export interface CreateAnnouncementDto {
  title: string;
  content: string;
  priority?: AnnouncementPriority;
  isPinned?: boolean;
  requiresAcknowledgement?: boolean;
  targetScope?: string; // 'ALL' | 'DEPARTMENT' | 'LOCATION' | 'SPECIFIC'
  targetIds?: string[];
  scheduledAt?: string;
  expiresAt?: string;
  attachments?: Array<{
    fileName: string;
    fileUrl: string;
    fileSize: number;
    fileType: string;
  }>;
}

export interface UpdateAnnouncementDto {
  title?: string;
  content?: string;
  priority?: AnnouncementPriority;
  status?: AnnouncementStatus;
  isPinned?: boolean;
  requiresAcknowledgement?: boolean;
  targetScope?: string;
  expiresAt?: string;
}

export interface ListAnnouncementsQuery {
  status?: AnnouncementStatus;
  priority?: AnnouncementPriority;
  targetScope?: string;
  isPinned?: boolean;
  page?: number;
  limit?: number;
}
