import { AnnouncementPriority, AnnouncementStatus, PulseCadence, RecognitionType, RewardRedemptionStatus, SurveyQuestionType } from '@prisma/client';
import {
  announcementDeliveryEngine,
  communityEngagementEngine,
  employeeSentimentEngine,
  engagementScoreEngine,
  pulseSurveyEngine,
  recognitionEngine,
  rewardEngine,
  surveyAnalyticsEngine,
} from '../../src/modules/employee-experience-engines';

describe('Sprint 11 — Employee Experience Engines Unit Tests', () => {
  describe('EmployeeSentimentEngine', () => {
    it('normalizes scores accurately onto 0-100 scale', () => {
      expect(employeeSentimentEngine.normalizeScore(4, 5)).toBe(80);
      expect(employeeSentimentEngine.normalizeScore(8, 10)).toBe(80);
      expect(employeeSentimentEngine.normalizeScore(0, 5)).toBe(0);
      expect(employeeSentimentEngine.normalizeScore(-1, 5)).toBe(0);
      expect(employeeSentimentEngine.normalizeScore(5, 5)).toBe(100);
    });

    it('evaluates composite sentiment and extracts themes and flight risks', () => {
      const result = employeeSentimentEngine.evaluateSentiment({
        pulseScores: [4, 5, 4, 5],
        surveyScores: [4, 4, 5],
        recognitionCountGiven: 5,
        recognitionCountReceived: 6,
        participationRate: 90,
      });

      expect(result.overallSentimentScore).toBeGreaterThanOrEqual(80);
      expect(result.pulseScore).toBeGreaterThanOrEqual(80);
      expect(result.surveyScore).toBeGreaterThanOrEqual(80);
      expect(result.cultureScore).toBeGreaterThanOrEqual(75);
      expect(result.sentimentTrend).toBe('IMPROVING');
      expect(result.flightRiskPercentage).toBeLessThan(30);
      expect(result.themes.length).toBeGreaterThan(0);
    });

    it('flags high flight risk when scores and participation are severely low', () => {
      const result = employeeSentimentEngine.evaluateSentiment({
        pulseScores: [1, 2, 1],
        surveyScores: [2, 1],
        recognitionCountGiven: 0,
        recognitionCountReceived: 0,
        participationRate: 30,
      });

      expect(result.flightRiskPercentage).toBeGreaterThanOrEqual(50);
      expect(result.sentimentTrend).toBe('DECLINING');
      expect(result.flightRiskIndicators.length).toBeGreaterThan(1);
    });
  });

  describe('EngagementScoreEngine', () => {
    it('calculates 5-dimension user engagement score correctly', () => {
      const scores = engagementScoreEngine.calculateUserEngagement({
        userId: 'user-1',
        recognitionAwardsGiven: 5,
        recognitionAwardsReceived: 5,
        surveysCompleted: 4,
        surveysAssigned: 4,
        pulseResponsesCount: 4,
        eventsAttended: 3,
        eventsRegistered: 3,
        communityPostsCount: 3,
        communityCommentsCount: 5,
        communitiesJoinedCount: 2,
        learningCoursesCompleted: 2,
        learningCertificationsEarned: 1,
      });

      expect(scores.recognitionScore).toBe(100);
      expect(scores.surveyScore).toBe(100);
      expect(scores.eventScore).toBe(100);
      expect(scores.communityScore).toBe(100);
      expect(scores.learningScore).toBe(100);
      expect(scores.overallScore).toBe(100);
    });

    it('handles zero activity gracefully with minimum bounds', () => {
      const scores = engagementScoreEngine.calculateUserEngagement({
        userId: 'user-zero',
        recognitionAwardsGiven: 0,
        recognitionAwardsReceived: 0,
        surveysCompleted: 0,
        surveysAssigned: 0,
        pulseResponsesCount: 0,
        eventsAttended: 0,
        eventsRegistered: 0,
        communityPostsCount: 0,
        communityCommentsCount: 0,
        communitiesJoinedCount: 0,
        learningCoursesCompleted: 0,
        learningCertificationsEarned: 0,
      });

      expect(scores.recognitionScore).toBe(0);
      expect(scores.eventScore).toBe(0);
      expect(scores.communityScore).toBe(0);
      expect(scores.learningScore).toBe(0);
      expect(scores.overallScore).toBeLessThan(30);
    });

    it('aggregates department engagement and organization index', () => {
      const deptResult = engagementScoreEngine.calculateDepartmentEngagement('dept-1', [
        {
          userId: 'u1',
          recognitionAwardsGiven: 3,
          recognitionAwardsReceived: 3,
          surveysCompleted: 3,
          surveysAssigned: 3,
          pulseResponsesCount: 2,
          eventsAttended: 2,
          eventsRegistered: 2,
          communityPostsCount: 2,
          communityCommentsCount: 2,
          communitiesJoinedCount: 2,
          learningCoursesCompleted: 1,
          learningCertificationsEarned: 1,
        },
      ]);

      expect(deptResult.departmentId).toBe('dept-1');
      expect(deptResult.averageScore).toBeGreaterThan(50);
      expect(deptResult.employeeCount).toBe(1);

      const orgIndex = engagementScoreEngine.calculateOrganizationEngagementIndex([80, 90, 70]);
      expect(orgIndex).toBe(80);
    });
  });

  describe('RecognitionEngine', () => {
    it('returns appropriate default points for each recognition type', () => {
      expect(recognitionEngine.getDefaultPoints(RecognitionType.PEER_TO_PEER)).toBe(50);
      expect(recognitionEngine.getDefaultPoints(RecognitionType.MANAGER)).toBe(150);
      expect(recognitionEngine.getDefaultPoints(RecognitionType.VALUES_BASED)).toBe(100);
      expect(recognitionEngine.getDefaultPoints(RecognitionType.MILESTONE)).toBe(300);
      expect(recognitionEngine.getDefaultPoints(RecognitionType.LEADERSHIP)).toBe(500);
    });

    it('prevents self-recognition and enforces message lengths', () => {
      const selfResult = recognitionEngine.validateRecognition({
        giverId: 'same-user',
        receiverId: 'same-user',
        recognitionType: RecognitionType.PEER_TO_PEER,
        message: 'Great job me!',
      });
      expect(selfResult.isValid).toBe(false);
      expect(selfResult.error).toContain('cannot give recognition to themselves');

      const shortResult = recognitionEngine.validateRecognition({
        giverId: 'user-1',
        receiverId: 'user-2',
        recognitionType: RecognitionType.PEER_TO_PEER,
        message: 'Hi',
      });
      expect(shortResult.isValid).toBe(false);
      expect(shortResult.error).toContain('at least 5 characters');
    });

    it('enforces monthly points allocation limits', () => {
      const limitResult = recognitionEngine.validateRecognition({
        giverId: 'user-1',
        receiverId: 'user-2',
        recognitionType: RecognitionType.PEER_TO_PEER,
        points: 200,
        message: 'Outstanding performance on Sprint 11',
        monthlyPointsGivenSoFar: 900,
        monthlyPointsLimit: 1000,
      });
      expect(limitResult.isValid).toBe(false);
      expect(limitResult.error).toContain('allowance exceeded');
    });

    it('generates ranked leaderboards correctly', () => {
      const leaderboard = recognitionEngine.generateLeaderboard([
        { giverId: 'u1', receiverId: 'u2', points: 100 },
        { giverId: 'u3', receiverId: 'u2', points: 50 },
        { giverId: 'u2', receiverId: 'u1', points: 50 },
      ]);

      expect(leaderboard[0].userId).toBe('u2');
      expect(leaderboard[0].totalPointsReceived).toBe(150);
      expect(leaderboard[0].rank).toBe(1);
      expect(leaderboard[1].userId).toBe('u1');
      expect(leaderboard[1].rank).toBe(2);
    });

    it('maps recognition to performance review impact for Sprint 5 integration', () => {
      const impact = recognitionEngine.mapToPerformanceReviewImpact('emp-1', [
        { title: 'Innovator', message: 'Engineered high performance caching', points: 100, categoryName: 'Innovation' },
        { title: 'Team Player', message: 'Helped onboard new joiners', points: 50, categoryName: 'Collaboration' },
        { title: 'Leadership', message: 'Led release deployment', points: 150, categoryName: 'Leadership' },
      ]);

      expect(impact.receiverId).toBe('emp-1');
      expect(impact.totalAwardsInCycle).toBe(3);
      expect(impact.totalPointsInCycle).toBe(300);
      expect(impact.valuesDemonstrated).toContain('Innovation');
      expect(impact.valuesDemonstrated).toContain('Collaboration');
      expect(impact.recommendedScoreAdjustment).toBe(0.2);
    });
  });

  describe('RewardEngine', () => {
    it('calculates point balances from transaction streams', () => {
      const balance = rewardEngine.calculatePointBalance([
        { amount: 500 },
        { amount: 150 },
        { amount: -200 },
        { amount: -50 },
      ]);
      expect(balance).toBe(400);
    });

    it('validates redemption eligibility against stock, active status, and point cost', () => {
      expect(
        rewardEngine.validateRedemptionEligibility({
          isActive: false,
          stockQuantity: 10,
          pointsCost: 100,
          userPointsBalance: 500,
        }).isEligible
      ).toBe(false);

      expect(
        rewardEngine.validateRedemptionEligibility({
          isActive: true,
          stockQuantity: 0,
          pointsCost: 100,
          userPointsBalance: 500,
        }).isEligible
      ).toBe(false);

      expect(
        rewardEngine.validateRedemptionEligibility({
          isActive: true,
          stockQuantity: 10,
          pointsCost: 500,
          userPointsBalance: 200,
        }).isEligible
      ).toBe(false);

      expect(
        rewardEngine.validateRedemptionEligibility({
          isActive: true,
          stockQuantity: 10,
          pointsCost: 200,
          userPointsBalance: 500,
        }).isEligible
      ).toBe(true);
    });

    it('generates unique voucher codes and checks status transitions', () => {
      const voucher = rewardEngine.generateVoucherCode('EXP');
      expect(voucher.startsWith('EXP-')).toBe(true);

      expect(rewardEngine.canTransition(RewardRedemptionStatus.PENDING, RewardRedemptionStatus.APPROVED)).toBe(true);
      expect(rewardEngine.canTransition(RewardRedemptionStatus.APPROVED, RewardRedemptionStatus.FULFILLED)).toBe(true);
      expect(rewardEngine.canTransition(RewardRedemptionStatus.FULFILLED, RewardRedemptionStatus.CANCELLED)).toBe(false);

      expect(rewardEngine.shouldRefundPoints(RewardRedemptionStatus.PENDING, RewardRedemptionStatus.REJECTED)).toBe(true);
      expect(rewardEngine.shouldRefundPoints(RewardRedemptionStatus.APPROVED, RewardRedemptionStatus.FULFILLED)).toBe(false);
    });
  });

  describe('SurveyAnalyticsEngine', () => {
    it('calculates eNPS score properly (-100 to +100)', () => {
      const enpsResult = surveyAnalyticsEngine.calculateEnps([10, 9, 8, 7, 5, 2]);
      // 2 Promoters (10, 9), 2 Passives (8, 7), 2 Detractors (5, 2)
      // (2/6 - 2/6) * 100 = 0
      expect(enpsResult.enps).toBe(0);
      expect(enpsResult.promoters).toBe(2);
      expect(enpsResult.detractors).toBe(2);

      const perfectEnps = surveyAnalyticsEngine.calculateEnps([10, 10, 9, 10]);
      expect(perfectEnps.enps).toBe(100);
    });

    it('calculates numerical rating statistics (mean, median, stdDev)', () => {
      const stats = surveyAnalyticsEngine.calculateRatingStats([2, 4, 4, 4, 5, 5, 7, 9]);
      expect(stats.average).toBe(5);
      expect(stats.median).toBe(4.5);
      expect(stats.min).toBe(2);
      expect(stats.max).toBe(9);
      expect(stats.stdDev).toBeGreaterThan(0);
    });

    it('aggregates question answers by type', () => {
      const ratingAgg = surveyAnalyticsEngine.aggregateQuestion(
        'q1',
        'How satisfied are you?',
        SurveyQuestionType.RATING_SCALE,
        [{ numericValue: 4 }, { numericValue: 5 }]
      );
      expect(ratingAgg.averageRating).toBe(4.5);

      const npsAgg = surveyAnalyticsEngine.aggregateQuestion(
        'q2',
        'Would you recommend us?',
        SurveyQuestionType.NPS,
        [{ numericValue: 10 }, { numericValue: 9 }]
      );
      expect(npsAgg.npsScore).toBe(100);
    });
  });

  describe('PulseSurveyEngine', () => {
    it('calculates next scheduled dates according to cadence', () => {
      const base = new Date('2026-01-01T00:00:00Z');
      const weekly = pulseSurveyEngine.calculateNextScheduledDate(PulseCadence.WEEKLY, base);
      expect(weekly.getDate()).toBe(8);

      const monthly = pulseSurveyEngine.calculateNextScheduledDate(PulseCadence.MONTHLY, base);
      expect(monthly.getMonth()).toBe(1); // Feb
    });

    it('classifies sentiment and computes trends against prior period', () => {
      expect(pulseSurveyEngine.classifySentiment(5, 5)).toBe('POSITIVE');
      expect(pulseSurveyEngine.classifySentiment(3, 5)).toBe('NEUTRAL');
      expect(pulseSurveyEngine.classifySentiment(1, 5)).toBe('NEGATIVE');

      const evaluation = pulseSurveyEngine.evaluateCampaign({
        cadence: PulseCadence.WEEKLY,
        scores: [4, 5, 5],
        previousPeriodScores: [3, 3, 3],
      });

      expect(evaluation.trend).toBe('IMPROVING');
      expect(evaluation.deltaScore).toBeGreaterThan(0);
      expect(evaluation.sentimentBreakdown.positive).toBe(3);
    });
  });

  describe('CommunityEngagementEngine', () => {
    it('calculates post hotness with time decay and ranks trending posts', () => {
      const now = new Date('2026-01-02T12:00:00Z');
      const freshPost = {
        postId: 'p1',
        likeCount: 10,
        commentCount: 5,
        createdAt: new Date('2026-01-02T10:00:00Z'), // 2 hrs old
      };
      const oldPost = {
        postId: 'p2',
        likeCount: 10,
        commentCount: 5,
        createdAt: new Date('2026-01-01T00:00:00Z'), // 36 hrs old
      };

      const freshScore = communityEngagementEngine.calculatePostHotness(freshPost, now);
      const oldScore = communityEngagementEngine.calculatePostHotness(oldPost, now);

      expect(freshScore).toBeGreaterThan(oldScore);

      const ranked = communityEngagementEngine.rankTrendingPosts([oldPost, freshPost], now);
      expect(ranked[0].postId).toBe('p1');
    });

    it('evaluates community health tiers', () => {
      const thriving = communityEngagementEngine.evaluateCommunityHealth({
        memberCount: 50,
        postsLast30Days: 40,
        commentsLast30Days: 120,
        activeMembersCount: 35,
      });
      expect(thriving.healthTier).toBe('THRIVING');
      expect(thriving.activityScore).toBeGreaterThanOrEqual(70);

      const inactive = communityEngagementEngine.evaluateCommunityHealth({
        memberCount: 0,
        postsLast30Days: 0,
        commentsLast30Days: 0,
        activeMembersCount: 0,
      });
      expect(inactive.healthTier).toBe('INACTIVE');
    });
  });

  describe('AnnouncementDeliveryEngine', () => {
    it('determines if an announcement is active based on schedule and expiry', () => {
      const now = new Date('2026-06-01T12:00:00Z');

      expect(
        announcementDeliveryEngine.isAnnouncementActive({
          status: AnnouncementStatus.PUBLISHED,
          scheduledAt: new Date('2026-06-01T10:00:00Z'),
          expiresAt: new Date('2026-06-02T10:00:00Z'),
          now,
        })
      ).toBe(true);

      // Future scheduled
      expect(
        announcementDeliveryEngine.isAnnouncementActive({
          status: AnnouncementStatus.PUBLISHED,
          scheduledAt: new Date('2026-06-05T10:00:00Z'),
          now,
        })
      ).toBe(false);

      // Expired
      expect(
        announcementDeliveryEngine.isAnnouncementActive({
          status: AnnouncementStatus.PUBLISHED,
          expiresAt: new Date('2026-05-30T10:00:00Z'),
          now,
        })
      ).toBe(false);
    });

    it('resolves audience targeting across ALL, DEPARTMENT, LOCATION, and SPECIFIC scopes', () => {
      expect(
        announcementDeliveryEngine.isUserInAudience({
          targetScope: 'ALL',
          userId: 'u1',
        })
      ).toBe(true);

      expect(
        announcementDeliveryEngine.isUserInAudience({
          targetScope: 'DEPARTMENT',
          targetIds: ['dept-engineering'],
          userDepartmentId: 'dept-engineering',
          userId: 'u1',
        })
      ).toBe(true);

      expect(
        announcementDeliveryEngine.isUserInAudience({
          targetScope: 'DEPARTMENT',
          targetIds: ['dept-engineering'],
          userDepartmentId: 'dept-finance',
          userId: 'u1',
        })
      ).toBe(false);

      expect(
        announcementDeliveryEngine.isUserInAudience({
          targetScope: 'SPECIFIC',
          targetIds: ['u1', 'u2'],
          userId: 'u1',
        })
      ).toBe(true);
    });

    it('returns priority flags and computes compliance rates', () => {
      const criticalFlags = announcementDeliveryEngine.getPriorityAttributes(AnnouncementPriority.CRITICAL);
      expect(criticalFlags.requiresUrgentBanner).toBe(true);
      expect(criticalFlags.requiresModalPopup).toBe(true);

      const rates = announcementDeliveryEngine.calculateComplianceRates(100, 80, 60);
      expect(rates.readRatePercentage).toBe(80);
      expect(rates.acknowledgementRatePercentage).toBe(60);
      expect(rates.pendingAcknowledgements).toBe(40);
    });
  });
});
