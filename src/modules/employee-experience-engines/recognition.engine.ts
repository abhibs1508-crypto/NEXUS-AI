import { RecognitionType } from '@prisma/client';

export interface GrantRecognitionParams {
  giverId: string;
  receiverId: string;
  recognitionType: RecognitionType;
  points?: number;
  message: string;
  categoryId?: string;
  monthlyPointsGivenSoFar?: number;
  monthlyPointsLimit?: number;
}

export interface RecognitionValidationResult {
  isValid: boolean;
  error?: string;
  calculatedPoints: number;
}

export interface LeaderboardEntry {
  userId: string;
  userName?: string;
  awardsReceivedCount: number;
  totalPointsReceived: number;
  awardsGivenCount: number;
  rank: number;
}

export interface PerformanceReviewRecognitionImpact {
  receiverId: string;
  totalAwardsInCycle: number;
  totalPointsInCycle: number;
  valuesDemonstrated: string[];
  peerFeedbackSnippets: string[];
  recommendedScoreAdjustment: number; // e.g. +0.1 to +0.5 on 5.0 scale
}

export class RecognitionEngine {
  /**
   * Default points by recognition type
   */
  public getDefaultPoints(type: RecognitionType): number {
    switch (type) {
      case RecognitionType.PEER_TO_PEER:
        return 50;
      case RecognitionType.MANAGER:
        return 150;
      case RecognitionType.VALUES_BASED:
        return 100;
      case RecognitionType.MILESTONE:
        return 300;
      case RecognitionType.LEADERSHIP:
        return 500;
      default:
        return 50;
    }
  }

  /**
   * Validate recognition submission
   */
  public validateRecognition(params: GrantRecognitionParams): RecognitionValidationResult {
    if (params.giverId === params.receiverId) {
      return {
        isValid: false,
        error: 'Employees cannot give recognition to themselves',
        calculatedPoints: 0,
      };
    }

    if (!params.message || params.message.trim().length < 5) {
      return {
        isValid: false,
        error: 'Recognition message must be at least 5 characters long',
        calculatedPoints: 0,
      };
    }

    const calculatedPoints = params.points !== undefined && params.points >= 0
      ? params.points
      : this.getDefaultPoints(params.recognitionType);

    // Monthly quota check
    const limit = params.monthlyPointsLimit || 1000;
    const current = params.monthlyPointsGivenSoFar || 0;
    if (current + calculatedPoints > limit) {
      return {
        isValid: false,
        error: `Monthly points allowance exceeded. Available: ${Math.max(0, limit - current)}, Requested: ${calculatedPoints}`,
        calculatedPoints: 0,
      };
    }

    return {
      isValid: true,
      calculatedPoints,
    };
  }

  /**
   * Build leaderboard from award records
   */
  public generateLeaderboard(
    awards: Array<{ giverId: string; receiverId: string; points: number }>
  ): LeaderboardEntry[] {
    const userMap = new Map<string, { receivedCount: number; points: number; givenCount: number }>();

    for (const award of awards) {
      // Receiver
      const recv = userMap.get(award.receiverId) || { receivedCount: 0, points: 0, givenCount: 0 };
      recv.receivedCount += 1;
      recv.points += award.points;
      userMap.set(award.receiverId, recv);

      // Giver
      const giv = userMap.get(award.giverId) || { receivedCount: 0, points: 0, givenCount: 0 };
      giv.givenCount += 1;
      userMap.set(award.giverId, giv);
    }

    const entries: LeaderboardEntry[] = Array.from(userMap.entries()).map(([userId, stats]) => ({
      userId,
      awardsReceivedCount: stats.receivedCount,
      totalPointsReceived: stats.points,
      awardsGivenCount: stats.givenCount,
      rank: 0,
    }));

    // Sort by points received descending
    entries.sort((a, b) => b.totalPointsReceived - a.totalPointsReceived);

    // Assign rank
    entries.forEach((entry, idx) => {
      entry.rank = idx + 1;
    });

    return entries;
  }

  /**
   * Sprint 5 Integration: Translate recognition history into performance review inputs
   */
  public mapToPerformanceReviewImpact(
    receiverId: string,
    awards: Array<{ title: string; message: string; points: number; categoryName?: string }>
  ): PerformanceReviewRecognitionImpact {
    const totalAwardsInCycle = awards.length;
    const totalPointsInCycle = awards.reduce((sum, a) => sum + a.points, 0);

    const valuesSet = new Set<string>();
    const peerFeedbackSnippets: string[] = [];

    for (const award of awards) {
      if (award.categoryName) {
        valuesSet.add(award.categoryName);
      }
      if (award.message && peerFeedbackSnippets.length < 5) {
        peerFeedbackSnippets.push(`"${award.message.slice(0, 100)}..." (${award.title})`);
      }
    }

    // Recommended adjustment: +0.1 for every 3 awards up to max +0.5
    let recommendedScoreAdjustment = 0;
    if (totalAwardsInCycle >= 10) recommendedScoreAdjustment = 0.5;
    else if (totalAwardsInCycle >= 6) recommendedScoreAdjustment = 0.3;
    else if (totalAwardsInCycle >= 3) recommendedScoreAdjustment = 0.2;
    else if (totalAwardsInCycle >= 1) recommendedScoreAdjustment = 0.1;

    return {
      receiverId,
      totalAwardsInCycle,
      totalPointsInCycle,
      valuesDemonstrated: Array.from(valuesSet),
      peerFeedbackSnippets,
      recommendedScoreAdjustment,
    };
  }
}

export const recognitionEngine = new RecognitionEngine();
