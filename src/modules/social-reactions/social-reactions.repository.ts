import { FeedReaction, SocialReactionType } from '@prisma/client';
import { prisma } from '../../config/database';

export class SocialReactionsRepository {
  public async getReactionAnalytics(organizationId: string): Promise<{
    totalReactions: number;
    breakdown: Record<SocialReactionType, number>;
    reactions: FeedReaction[];
  }> {
    const reactions = await prisma.feedReaction.findMany({
      where: {
        post: { organizationId },
      },
    });

    const breakdown: Record<SocialReactionType, number> = {
      LIKE: 0,
      LOVE: 0,
      CELEBRATE: 0,
      INSIGHTFUL: 0,
      SUPPORT: 0,
      THANK_YOU: 0,
    };

    for (const r of reactions) {
      if (breakdown[r.reactionType] !== undefined) {
        breakdown[r.reactionType] += 1;
      }
    }

    return {
      totalReactions: reactions.length,
      breakdown,
      reactions,
    };
  }
}

export const socialReactionsRepository = new SocialReactionsRepository();
