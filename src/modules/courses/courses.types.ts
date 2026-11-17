import {
  ComplianceType,
  CourseContentType,
  CourseFormat,
  CourseLevel,
  CourseStatus,
} from '@prisma/client';

export interface CreateCourseCategoryDto {
  name: string;
  slug?: string;
  description?: string;
  parentCategoryId?: string;
  icon?: string;
  displayOrder?: number;
}

export interface CreateCourseDto {
  title: string;
  code?: string;
  categoryId?: string;
  description?: string;
  level?: CourseLevel;
  format?: CourseFormat;
  status?: CourseStatus;
  durationMinutes?: number;
  passingScore?: number;
  isMandatory?: boolean;
  complianceType?: ComplianceType;
  validityDays?: number;
  thumbnailUrl?: string;
}

export interface UpdateCourseDto {
  title?: string;
  categoryId?: string;
  description?: string;
  level?: CourseLevel;
  format?: CourseFormat;
  status?: CourseStatus;
  durationMinutes?: number;
  passingScore?: number;
  isMandatory?: boolean;
  complianceType?: ComplianceType;
  validityDays?: number;
  thumbnailUrl?: string;
}

export interface CreateCourseModuleDto {
  title: string;
  description?: string;
  orderIndex?: number;
  durationMinutes?: number;
}

export interface CreateCourseContentDto {
  title: string;
  contentType: CourseContentType;
  contentUrl?: string;
  textBody?: string;
  durationMinutes?: number;
  orderIndex?: number;
  isMandatory?: boolean;
  metadata?: Record<string, unknown>;
}

export interface CreateCourseAssessmentDto {
  title: string;
  description?: string;
  passingScore?: number;
  durationMinutes?: number;
  maxAttempts?: number;
  isRequired?: boolean;
  questions?: {
    questionText: string;
    points?: number;
    options?: string[];
    correctAnswer: string;
    explanation?: string;
    orderIndex?: number;
  }[];
}

export interface CourseFilterQuery {
  categoryId?: string;
  level?: CourseLevel;
  format?: CourseFormat;
  status?: CourseStatus;
  isMandatory?: boolean;
  complianceType?: ComplianceType;
  search?: string;
  page?: number;
  limit?: number;
}
