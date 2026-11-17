export interface PostEngagementData {
  postId: string;
  likeCount: number;
  commentCount: number;
  createdAt: Date;
}

export interface CommunityHealthInput {
  memberCount: number;
  postsLast30Days: number;
  commentsLast30Days: number;
  activeMembersCount: number;
}

export interface CommunityHealthOutput {
  activityScore: number; // 0 to 100
  memberParticipationRate: number; // 0 to 100
  healthTier: 'THRIVING' | 'HEALTHY' | 'MODERATE' | 'INACTIVE';
  insights: string[];
}

export class CommunityEngagementEngine {
  /**
   * Calculate trending / hotness score for a post
   * Formula: (likes * 2 + comments * 3) / (age_in_hours + 2)^1.5
   */
  public calculatePostHotness(post: PostEngagementData, now: Date = new Date()): number {
    const ageInHours = Math.max(0, (now.getTime() - new Date(post.createdAt).getTime()) / (1000 * 60 * 60));
    const interactionScore = post.likeCount * 2 + post.commentCount * 3;
    const timeDecay = Math.pow(ageInHours + 2, 1.5);
    const hotness = (interactionScore / timeDecay) * 100;
    return Math.round(hotness * 100) / 100;
  }

  /**
   * Sort posts by trending hotness
   */
  public rankTrendingPosts(posts: PostEngagementData[], now: Date = new Date()): PostEngagementData[] {
    return [...posts].sort((a, b) => this.calculatePostHotness(b, now) - this.calculatePostHotness(a, now));
  }

  /**
   * Compute community health & activity tier
   */
  public evaluateCommunityHealth(input: CommunityHealthInput): CommunityHealthOutput {
    if (input.memberCount <= 0) {
      return {
        activityScore: 0,
        memberParticipationRate: 0,
        healthTier: 'INACTIVE',
        insights: ['No members enrolled in this community'],
      };
    }

    const memberParticipationRate = Math.min(
      100,
      Math.round((input.activeMembersCount / input.memberCount) * 100)
    );

    // Activity score: based on posts per member and comments per post
    const postsRatio = Math.min(50, (input.postsLast30Days / input.memberCount) * 50);
    const avgCommentsPerPost = input.postsLast30Days > 0 ? input.commentsLast30Days / input.postsLast30Days : 0;
    const commentScore = Math.min(50, avgCommentsPerPost * 10);

    const activityScore = Math.min(100, Math.round(postsRatio + commentScore));

    let healthTier: 'THRIVING' | 'HEALTHY' | 'MODERATE' | 'INACTIVE' = 'MODERATE';
    const insights: string[] = [];

    if (activityScore >= 70 && memberParticipationRate >= 50) {
      healthTier = 'THRIVING';
      insights.push('High member engagement with regular organic discussions');
    } else if (activityScore >= 60 || memberParticipationRate >= 40) {
      healthTier = 'HEALTHY';
      insights.push('Healthy activity levels with steady participation');
    } else if (activityScore >= 30) {
      healthTier = 'MODERATE';
      insights.push('Moderate activity; consider hosting community events or prompts');
    } else {
      healthTier = 'INACTIVE';
      insights.push('Low participation; community may benefit from refreshed leadership or topics');
    }

    return {
      activityScore,
      memberParticipationRate,
      healthTier,
      insights,
    };
  }
}

export const communityEngagementEngine = new CommunityEngagementEngine();
