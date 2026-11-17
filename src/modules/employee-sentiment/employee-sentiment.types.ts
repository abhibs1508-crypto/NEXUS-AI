export interface SentimentSnapshotDto {
  id: string;
  departmentId?: string | null;
  snapshotDate: Date;
  overallSentimentScore: number;
  pulseScore: number;
  surveyScore: number;
  recognitionScore: number;
  participationRate: number;
  flightRiskPercentage: number;
  sentimentTrend: string;
  themesJson?: unknown;
}
