import { Course, CourseCategory, CourseModule, CourseContent, CourseAssessment } from '@prisma/client';
import { AppError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { coursesRepository } from './courses.repository';
import {
  CourseFilterQuery,
  CreateCourseAssessmentDto,
  CreateCourseCategoryDto,
  CreateCourseContentDto,
  CreateCourseDto,
  CreateCourseModuleDto,
  UpdateCourseDto,
} from './courses.types';

export class CoursesService {
  public async createCategory(
    organizationId: string,
    data: CreateCourseCategoryDto,
    actorUserId: string
  ): Promise<CourseCategory> {
    const category = await coursesRepository.createCategory(organizationId, data);
    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'COURSE_CATEGORY_CREATED',
      resource: 'CourseCategory',
      resourceId: category.id,
      newValue: category,
    });
    return category;
  }

  public async getCategories(organizationId: string): Promise<CourseCategory[]> {
    return coursesRepository.findCategories(organizationId);
  }

  public async createCourse(
    organizationId: string,
    data: CreateCourseDto,
    actorUserId: string,
    creatorEmployeeId?: string
  ): Promise<Course> {
    if (data.code) {
      const existing = await coursesRepository.findCourseByCode(organizationId, data.code);
      if (existing) {
        throw AppError.conflict(ErrorCode.COURSE_ALREADY_EXISTS, 'Course code already exists in this organization');
      }
    }

    const course = await coursesRepository.createCourse(organizationId, data, creatorEmployeeId);
    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'COURSE_CREATED',
      resource: 'Course',
      resourceId: course.id,
      newValue: course,
    });
    return course;
  }

  public async getCourseById(organizationId: string, id: string): Promise<Record<string, unknown>> {
    const course = await coursesRepository.findCourseById(organizationId, id);
    if (!course) {
      throw AppError.notFound(ErrorCode.COURSE_NOT_FOUND, 'Course not found');
    }
    return course;
  }

  public async updateCourse(
    organizationId: string,
    id: string,
    data: UpdateCourseDto,
    actorUserId: string
  ): Promise<Course> {
    const existing = await coursesRepository.findCourseById(organizationId, id);
    if (!existing) {
      throw AppError.notFound(ErrorCode.COURSE_NOT_FOUND, 'Course not found');
    }

    const updated = await coursesRepository.updateCourse(organizationId, id, data);
    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'COURSE_UPDATED',
      resource: 'Course',
      resourceId: id,
      oldValue: existing,
      newValue: updated,
    });
    return updated;
  }

  public async publishCourse(
    organizationId: string,
    id: string,
    actorUserId: string
  ): Promise<Course> {
    const existing = await coursesRepository.findCourseById(organizationId, id);
    if (!existing) {
      throw AppError.notFound(ErrorCode.COURSE_NOT_FOUND, 'Course not found');
    }

    const updated = await coursesRepository.updateCourse(organizationId, id, { status: 'PUBLISHED' });
    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'COURSE_PUBLISHED',
      resource: 'Course',
      resourceId: id,
      oldValue: existing,
      newValue: updated,
    });
    return updated;
  }

  public async listCourses(
    organizationId: string,
    filters: CourseFilterQuery
  ): Promise<{ courses: Course[]; total: number }> {
    return coursesRepository.listCourses(organizationId, filters);
  }

  public async deleteCourse(
    organizationId: string,
    id: string,
    actorUserId: string
  ): Promise<Course> {
    const existing = await coursesRepository.findCourseById(organizationId, id);
    if (!existing) {
      throw AppError.notFound(ErrorCode.COURSE_NOT_FOUND, 'Course not found');
    }

    const deleted = await coursesRepository.deleteCourse(organizationId, id);
    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'COURSE_DELETED',
      resource: 'Course',
      resourceId: id,
      oldValue: existing,
    });
    return deleted;
  }

  public async addModule(
    organizationId: string,
    courseId: string,
    data: CreateCourseModuleDto,
    actorUserId: string
  ): Promise<CourseModule> {
    const course = await coursesRepository.findCourseById(organizationId, courseId);
    if (!course) {
      throw AppError.notFound(ErrorCode.COURSE_NOT_FOUND, 'Course not found');
    }

    const module = await coursesRepository.addModule(courseId, data);
    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'COURSE_MODULE_CREATED',
      resource: 'CourseModule',
      resourceId: module.id,
      newValue: module,
    });
    return module;
  }

  public async addContent(
    organizationId: string,
    moduleId: string,
    data: CreateCourseContentDto,
    actorUserId: string
  ): Promise<CourseContent> {
    const content = await coursesRepository.addContent(moduleId, data);
    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'COURSE_CONTENT_CREATED',
      resource: 'CourseContent',
      resourceId: content.id,
      newValue: content,
    });
    return content;
  }

  public async addAssessment(
    organizationId: string,
    courseId: string,
    data: CreateCourseAssessmentDto,
    actorUserId: string
  ): Promise<CourseAssessment> {
    const course = await coursesRepository.findCourseById(organizationId, courseId);
    if (!course) {
      throw AppError.notFound(ErrorCode.COURSE_NOT_FOUND, 'Course not found');
    }

    const assessment = await coursesRepository.addAssessment(courseId, data);
    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'COURSE_ASSESSMENT_CREATED',
      resource: 'CourseAssessment',
      resourceId: assessment.id,
      newValue: assessment,
    });
    return assessment;
  }
}

export const coursesService = new CoursesService();
