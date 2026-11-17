import { ReactionAnalyticsDto } from './social-reactions.types';
import { socialReactionsRepository, SocialReactionsRepository } from './social-reactions.repository';

export class SocialReactionsService {
  constructor(private readonly repository: SocialReactionsRepository = socialReactionsRepository) {}

  public async getAnalytics(organizationId: string): Promise<ReactionAnalyticsDto> {
    const raw = await this.repository.getReactionAnalytics(organizationId);

    // Group by post
    const postCounts = new Map<string, number>();
    const userCounts = new Map<string, number>();

    for (const r of raw.reactions) {
      if (r.postId) {
        postCounts.set(r.postId, (postCounts.get(r.postId) || 0) + 1);
      }
      userCounts.set(r.userId, (userCounts.get(r.userId) || 0) + 1);
    }

    const topReactedPosts = Array.from(postCounts.entries())
      .map(([postId, count]) => ({ postId, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const topContributors = Array.from(userCounts.entries())
      .map(([userId, reactionCount]) => ({ userId, reactionCount }))
      .sort((a, b) => b.reactionCount - a.reactionCount)
      .slice(0, 5);

    return {
      totalReactions: raw.totalReactions,
      breakdown: raw.breakdown,
      topReactedPosts,
      topContributors,
    };
  }
}

export const socialReactionsService = new SocialReactionsService();
