export type FeedbackType = 'PEER' | 'UPWARD' | 'CROSS_FUNCTIONAL';
export type FeedbackRequestStatus = 'REQUESTED' | 'SUBMITTED' | 'DECLINED';

export interface CreateFeedbackRequestDto {
  reviewId: string;
  employeeId: string;
  reviewerId: string;
  feedbackType: FeedbackType;
  anonymous?: boolean;
}

export interface SubmitFeedbackResponseDto {
  feedbackRequestId: string;
  comments: string;
  rating: number; // 1.0 - 5.0
}

export interface FeedbackItemResponseDto {
  id: string;
  feedbackRequestId: string;
  reviewId: string;
  employeeId: string;
  reviewerId: string | null;
  reviewerName: string;
  feedbackType: string;
  anonymous: boolean;
  rating: number;
  comments: string;
  submittedAt: Date;
}

export interface EmployeeFeedbackSummaryResponseDto {
  employeeId: string;
  averageRating: number;
  totalFeedbacks: number;
  feedbacks: FeedbackItemResponseDto[];
}
