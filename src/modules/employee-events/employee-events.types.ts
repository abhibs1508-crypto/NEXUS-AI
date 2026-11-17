import { EventStatus, EventType } from '@prisma/client';

export interface CreateCompanyEventDto {
  title: string;
  description?: string;
  eventType?: EventType;
  location?: string;
  isVirtual?: boolean;
  meetingUrl?: string;
  startsAt: string;
  endsAt: string;
  capacity?: number;
  workflowInstanceId?: string; // Sprint 10 Workflow link
}

export interface RegisterEventDto {
  notes?: string;
}

export interface SubmitEventFeedbackDto {
  rating: number; // 1 to 5
  comments?: string;
}

export interface ListEventsQuery {
  eventType?: EventType;
  status?: EventStatus;
  upcomingOnly?: boolean;
  page?: number;
  limit?: number;
}
