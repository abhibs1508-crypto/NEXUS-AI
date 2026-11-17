import { CommunityType } from '@prisma/client';

export interface CreateCommunityDto {
  name: string;
  slug: string;
  description?: string;
  communityType?: CommunityType;
  isPrivate?: boolean;
  avatarUrl?: string;
}

export interface CreateCommunityPostDto {
  title: string;
  content: string;
  isPinned?: boolean;
}

export interface CreateCommunityCommentDto {
  content: string;
}

export interface ListCommunitiesQuery {
  communityType?: CommunityType;
  isPrivate?: boolean;
  page?: number;
  limit?: number;
}
