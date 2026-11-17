export interface ForecastQueryParams {
  horizonDays?: 30 | 60 | 90 | 180;
}

export interface HiringSummaryMetrics {
  totalRequisitions: number;
  openRequisitions: number;
  totalCandidates: number;
  activeApplications: number;
  interviewsConducted: number;
  offersExtended: number;
  offersAccepted: number;
  hiresCompleted: number;
  avgTimeToFillDays: number;
  offerAcceptanceRate: number;
  diversityRatio?: number;
}
