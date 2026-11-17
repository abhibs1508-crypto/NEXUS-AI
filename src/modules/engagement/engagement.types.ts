export interface UserEngagementScoreDto {
  userId: string;
  overallScore: number;
  recognitionScore: number;
  surveyScore: number;
  eventScore: number;
  communityScore: number;
  learningScore: number;
  calculationDate: Date;
}

export interface DepartmentEngagementComparisonDto {
  departmentId: string;
  departmentName?: string;
  averageScore: number;
  employeeCount: number;
}
