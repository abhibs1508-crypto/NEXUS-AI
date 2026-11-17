export interface ExecutiveDashboardMetricsDto {
  overallEngagementIndex: number; // 0 to 100
  employeeSatisfactionScore: number; // 0 to 100
  enpsScore: number; // -100 to +100
  participationRate: number; // 0 to 100
  totalRecognitionsGranted: number;
  totalRewardsRedeemed: number;
  totalCommunitiesCount: number;
  activeCommunityMembers: number;
  surveyCompletionRate: number;
  pulseSentimentTrend: string;
  flightRiskCount: number;
  flightRiskPercentage: number;
  departmentComparisons: Array<{
    departmentName: string;
    engagementScore: number;
    healthStatus: string;
  }>;
  flightRiskIndicators: string[];
}
