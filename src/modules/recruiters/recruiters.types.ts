export interface CreateRecruiterInput {
  employeeId: string;
  title?: string;
  assignedRequisitions?: number;
}

export interface RecordRecruiterMetricsInput {
  period: string; // e.g. "2026-Q1" or "2026-10"
  positionsManaged: number;
  candidatesReviewed: number;
  interviewsScheduled: number;
  offersReleased: number;
  hiresCompleted: number;
  timeToHireDays: number;
  offerAcceptanceRate: number;
}

export interface RecruiterFilterQuery {
  page?: number;
  limit?: number;
  isActive?: boolean;
}
