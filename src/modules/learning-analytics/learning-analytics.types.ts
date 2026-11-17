export interface LearningAnalyticsSummary {
  totalCourses: number;
  publishedCourses: number;
  totalEnrollments: number;
  completedEnrollments: number;
  courseCompletionRate: number; // percentage
  totalCertificationsIssued: number;
  activeCertificationsRate: number; // percentage
  totalTrainingHours: number;
  avgTrainingHoursPerEmployee: number;
  learningAdoptionRate: number; // percentage
  skillGrowthIndex: number; // 0 - 100
  leadershipReadinessIndex: number; // 0 - 100
  complianceRate: number; // percentage
  auditRiskLevel: 'LOW_RISK' | 'MODERATE_RISK' | 'CRITICAL_AUDIT_RISK';
}

export interface DepartmentLearningMetric {
  departmentId: string;
  departmentName: string;
  enrolledCount: number;
  completedCount: number;
  completionRate: number;
  totalTrainingHours: number;
  complianceRate: number;
  learningIndex: number; // 0 - 100
}
