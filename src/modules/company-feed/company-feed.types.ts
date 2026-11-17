import { FeedType } from '@prisma/client';

export interface CreateFeedPostDto {
  content: string;
  feedType?: FeedType;
  departmentId?: string;
  groupId?: string;
  isPinned?: boolean;
  mediaUrls?: string[];
  tags?: string[];
  mentionedUserIds?: string[];
}

export interface CreateFeedCommentDto {
  content: string;
  parentId?: string;
}

export interface ListFeedPostsQuery {
  feedType?: FeedType;
  departmentId?: string;
  groupId?: string;
  isPinned?: boolean;
  page?: number;
  limit?: number;
}
