export interface UserEngagementMetrics {
  userId: string;
  departmentId?: string;
  recognitionAwardsGiven: number;
  recognitionAwardsReceived: number;
  surveysCompleted: number;
  surveysAssigned: number;
  pulseResponsesCount: number;
  eventsAttended: number;
  eventsRegistered: number;
  communityPostsCount: number;
  communityCommentsCount: number;
  communitiesJoinedCount: number;
  learningCoursesCompleted: number; // Sprint 8 LMS
  learningCertificationsEarned: number; // Sprint 8 LMS
}

export interface DimensionScores {
  recognitionScore: number;
  surveyScore: number;
  eventScore: number;
  communityScore: number;
  learningScore: number;
  overallScore: number;
}

export interface DepartmentEngagementResult {
  departmentId: string;
  departmentName?: string;
  averageScore: number;
  employeeCount: number;
  dimensionAverages: {
    recognition: number;
    surveys: number;
    events: number;
    community: number;
    learning: number;
  };
}

export class EngagementScoreEngine {
  /**
   * Calculate dimension scores and overall engagement score for a user
   */
  public calculateUserEngagement(metrics: UserEngagementMetrics): DimensionScores {
    // 1. Recognition Score (max 100)
    // Up to 5 given (10 pts each = 50) + up to 5 received (10 pts each = 50)
    const recGivenScore = Math.min(50, metrics.recognitionAwardsGiven * 10);
    const recRecvScore = Math.min(50, metrics.recognitionAwardsReceived * 10);
    const recognitionScore = Math.min(100, recGivenScore + recRecvScore);

    // 2. Survey Score (max 100)
    // Survey completion rate + pulse participation
    let surveyCompletionRate = 100;
    if (metrics.surveysAssigned > 0) {
      surveyCompletionRate = Math.min(100, (metrics.surveysCompleted / metrics.surveysAssigned) * 100);
    }
    const pulseScore = Math.min(100, metrics.pulseResponsesCount * 25); // 4 pulses = 100
    const surveyScore = Math.round(surveyCompletionRate * 0.6 + pulseScore * 0.4);

    // 3. Event Score (max 100)
    // Registration (up to 30) + Attendance (up to 70)
    const regScore = Math.min(30, metrics.eventsRegistered * 15);
    const attScore = Math.min(70, metrics.eventsAttended * 35);
    const eventScore = Math.min(100, regScore + attScore);

    // 4. Community Score (max 100)
    // Membership (20), Posts (40), Comments (40)
    const commJoinScore = Math.min(20, metrics.communitiesJoinedCount * 10);
    const commPostScore = Math.min(40, metrics.communityPostsCount * 20);
    const commCommentScore = Math.min(40, metrics.communityCommentsCount * 10);
    const communityScore = Math.min(100, commJoinScore + commPostScore + commCommentScore);

    // 5. Learning Score (Sprint 8 LMS integration, max 100)
    // Course completions (up to 60) + Certifications (up to 40)
    const courseScore = Math.min(60, metrics.learningCoursesCompleted * 30);
    const certScore = Math.min(40, metrics.learningCertificationsEarned * 40);
    const learningScore = Math.min(100, courseScore + certScore);

    // 6. Overall Composite Score (Each dimension is 20%)
    const overallScore = Math.round(
      recognitionScore * 0.20 +
      surveyScore * 0.20 +
      eventScore * 0.20 +
      communityScore * 0.20 +
      learningScore * 0.20
    );

    return {
      recognitionScore,
      surveyScore,
      eventScore,
      communityScore,
      learningScore,
      overallScore,
    };
  }

  /**
   * Aggregate scores across a department
   */
  public calculateDepartmentEngagement(
    departmentId: string,
    departmentUsers: UserEngagementMetrics[]
  ): DepartmentEngagementResult {
    if (departmentUsers.length === 0) {
      return {
        departmentId,
        averageScore: 0,
        employeeCount: 0,
        dimensionAverages: {
          recognition: 0,
          surveys: 0,
          events: 0,
          community: 0,
          learning: 0,
        },
      };
    }

    const calculated = departmentUsers.map((u) => this.calculateUserEngagement(u));
    const count = calculated.length;

    const sumOverall = calculated.reduce((acc, c) => acc + c.overallScore, 0);
    const sumRec = calculated.reduce((acc, c) => acc + c.recognitionScore, 0);
    const sumSur = calculated.reduce((acc, c) => acc + c.surveyScore, 0);
    const sumEvt = calculated.reduce((acc, c) => acc + c.eventScore, 0);
    const sumCom = calculated.reduce((acc, c) => acc + c.communityScore, 0);
    const sumLrn = calculated.reduce((acc, c) => acc + c.learningScore, 0);

    return {
      departmentId,
      averageScore: Math.round(sumOverall / count),
      employeeCount: count,
      dimensionAverages: {
        recognition: Math.round(sumRec / count),
        surveys: Math.round(sumSur / count),
        events: Math.round(sumEvt / count),
        community: Math.round(sumCom / count),
        learning: Math.round(sumLrn / count),
      },
    };
  }

  /**
   * Calculate organization-wide engagement index
   */
  public calculateOrganizationEngagementIndex(userScores: number[]): number {
    if (userScores.length === 0) return 0;
    const sum = userScores.reduce((acc, s) => acc + s, 0);
    return Math.round((sum / userScores.length) * 10) / 10;
  }
}

export const engagementScoreEngine = new EngagementScoreEngine();
