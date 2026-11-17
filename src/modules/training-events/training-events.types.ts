import {
  Course,
  TrainingAttendance,
  TrainingAttendanceStatus,
  TrainingEvent,
  TrainingEventStatus,
  TrainingEventType,
} from '@prisma/client';

export type TrainingEventWithDetails = TrainingEvent & {
  course?: Course | null;
  instructor?: {
    employeeCode: string;
    user: { firstName: string; lastName: string; email: string };
  } | null;
  attendances?: (TrainingAttendance & {
    employee: {
      employeeCode: string;
      user: { firstName: string; lastName: string; email: string };
    };
  })[];
};

export interface CreateTrainingEventDto {
  title: string;
  courseId?: string;
  description?: string;
  eventType?: TrainingEventType;
  instructorId?: string;
  instructorName?: string;
  location?: string;
  meetingUrl?: string;
  startTime: string;
  endTime: string;
  capacity?: number;
  isCompliance?: boolean;
}

export interface UpdateTrainingEventDto {
  title?: string;
  description?: string;
  eventType?: TrainingEventType;
  instructorId?: string;
  instructorName?: string;
  location?: string;
  meetingUrl?: string;
  startTime?: string;
  endTime?: string;
  capacity?: number;
  status?: TrainingEventStatus;
  isCompliance?: boolean;
}

export interface RecordTrainingAttendanceDto {
  employeeId: string;
  status: TrainingAttendanceStatus;
  feedbackRating?: number; // 1 - 5
  feedbackNotes?: string;
  attendedMinutes?: number;
}

export interface TrainingEventFilterQuery {
  eventType?: TrainingEventType;
  status?: TrainingEventStatus;
  isCompliance?: boolean;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}
