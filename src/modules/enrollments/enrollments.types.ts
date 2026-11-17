import {
  ContentProgressStatus,
  Course,
  CourseAssessmentAttempt,
  CourseContent,
  CourseEnrollment,
  CourseModule,
  CourseProgress,
  EnrollmentStatus,
  EnrollmentType,
} from '@prisma/client';

export type CourseEnrollmentWithDetails = CourseEnrollment & {
  course: Course & {
    modules: (CourseModule & {
      contents: CourseContent[];
    })[];
  };
  employee: {
    employeeCode: string;
    user: {
      firstName: string;
      lastName: string;
      email: string;
    };
  };
  progressList: CourseProgress[];
  assessmentAttempts: CourseAssessmentAttempt[];
};

export interface CreateEnrollmentDto {
  courseId: string;
  employeeId?: string; // If omitted, defaults to current authenticated employee
  enrollmentType?: EnrollmentType;
  dueDate?: string;
}

export interface UpdateContentProgressDto {
  contentId: string;
  status: ContentProgressStatus;
  timeSpentMinutes?: number;
}

export interface SubmitAssessmentAttemptDto {
  answers: {
    questionId: string;
    candidateAnswer: string;
  }[];
}

export interface EnrollmentFilterQuery {
  courseId?: string;
  employeeId?: string;
  status?: EnrollmentStatus;
  page?: number;
  limit?: number;
}
