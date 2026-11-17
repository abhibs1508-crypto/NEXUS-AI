import { SocialReactionType } from '@prisma/client';

export interface ReactionAnalyticsDto {
  totalReactions: number;
  breakdown: Record<SocialReactionType, number>;
  topReactedPosts: Array<{ postId: string; count: number }>;
  topContributors: Array<{ userId: string; reactionCount: number }>;
}
