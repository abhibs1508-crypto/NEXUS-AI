import { FeedbackType } from '@prisma/client';

export interface SubmitFeedbackDto {
  recipientId?: string;
  feedbackType?: FeedbackType;
  category: string;
  content: string;
  isAnonymous?: boolean;
}

export interface ActionFeedbackDto {
  status: 'REVIEWED' | 'ACTIONED';
  actionNotes: string;
}

export interface ListFeedbackQuery {
  feedbackType?: FeedbackType;
  category?: string;
  status?: string;
  recipientId?: string;
  page?: number;
  limit?: number;
}
