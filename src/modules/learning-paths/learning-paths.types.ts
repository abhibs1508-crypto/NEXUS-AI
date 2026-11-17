import { CourseLevel, LearningPathStatus } from '@prisma/client';

export interface CreateLearningPathDto {
  title: string;
  code?: string;
  slug?: string;
  description?: string;
  targetRole?: string;
  departmentId?: string;
  level?: CourseLevel;
  status?: LearningPathStatus;
  estimatedHours?: number;
  steps?: {
    courseId: string;
    stepOrder: number;
    isMandatory?: boolean;
    prerequisites?: string[];
  }[];
}

export interface UpdateLearningPathDto {
  title?: string;
  description?: string;
  targetRole?: string;
  departmentId?: string;
  level?: CourseLevel;
  status?: LearningPathStatus;
  estimatedHours?: number;
}

export interface AddLearningPathStepDto {
  courseId: string;
  stepOrder: number;
  isMandatory?: boolean;
  prerequisites?: string[];
}

export interface EnrollLearningPathDto {
  employeeId?: string;
}

export interface LearningPathFilterQuery {
  targetRole?: string;
  departmentId?: string;
  level?: CourseLevel;
  status?: LearningPathStatus;
  search?: string;
  page?: number;
  limit?: number;
}
