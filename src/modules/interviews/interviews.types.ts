import { InterviewRecommendation, InterviewRoundType, InterviewStatus } from '@prisma/client';

export interface ScheduleInterviewInput {
  applicationId: string;
  roundNumber?: number;
  roundType?: InterviewRoundType;
  title: string;
  scheduledStartTime: Date | string;
  scheduledEndTime: Date | string;
  meetingLink?: string;
  meetingLocation?: string;
  notes?: string;
  panelMemberIds: Array<{ employeeId: string; isLead?: boolean }>;
}

export interface SubmitInterviewFeedbackInput {
  recommendation: InterviewRecommendation;
  technicalRating: number;
  communicationRating: number;
  problemSolvingRating: number;
  cultureFitRating: number;
  overallRating: number;
  strengths?: string;
  weaknesses?: string;
  comments?: string;
}

export interface InterviewFilterQuery {
  page?: number;
  limit?: number;
  applicationId?: string;
  status?: InterviewStatus;
  roundType?: InterviewRoundType;
}
