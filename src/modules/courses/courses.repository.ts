import { Course, CourseCategory, CourseModule, CourseContent, CourseAssessment, Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import {
  CourseFilterQuery,
  CreateCourseAssessmentDto,
  CreateCourseCategoryDto,
  CreateCourseContentDto,
  CreateCourseDto,
  CreateCourseModuleDto,
  UpdateCourseDto,
} from './courses.types';

export class CoursesRepository {
  public async createCategory(
    organizationId: string,
    data: CreateCourseCategoryDto
  ): Promise<CourseCategory> {
    const slug = data.slug || data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    return prisma.courseCategory.create({
      data: {
        organizationId,
        name: data.name,
        slug,
        description: data.description,
        parentCategoryId: data.parentCategoryId,
        icon: data.icon,
        displayOrder: data.displayOrder ?? 0,
      },
    });
  }

  public async findCategories(organizationId: string): Promise<CourseCategory[]> {
    return prisma.courseCategory.findMany({
      where: { organizationId },
      include: {
        subCategories: true,
        _count: { select: { courses: true } },
      },
      orderBy: { displayOrder: 'asc' },
    });
  }

  public async createCourse(
    organizationId: string,
    data: CreateCourseDto,
    creatorEmployeeId?: string
  ): Promise<Course> {
    const code = data.code || `CRS-${Date.now().toString(36).toUpperCase()}`;
    return prisma.course.create({
      data: {
        organizationId,
        categoryId: data.categoryId,
        title: data.title,
        code,
        description: data.description,
        level: data.level ?? 'BEGINNER',
        format: data.format ?? 'SELF_PACED',
        status: data.status ?? 'DRAFT',
        durationMinutes: data.durationMinutes ?? 60,
        passingScore: data.passingScore ?? 70.0,
        isMandatory: data.isMandatory ?? false,
        complianceType: data.complianceType ?? 'NONE',
        validityDays: data.validityDays,
        thumbnailUrl: data.thumbnailUrl,
        createdByEmployeeId: creatorEmployeeId,
      },
      include: {
        category: true,
      },
    });
  }

  public async findCourseById(organizationId: string, id: string): Promise<Record<string, unknown> | null> {
    return prisma.course.findFirst({
      where: { id, organizationId },
      include: {
        category: true,
        creator: {
          select: {
            id: true,
            employeeCode: true,
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
        modules: {
          orderBy: { orderIndex: 'asc' },
          include: {
            contents: {
              orderBy: { orderIndex: 'asc' },
            },
          },
        },
        assessments: {
          include: {
            questions: { orderBy: { orderIndex: 'asc' } },
          },
        },
        _count: {
          select: { enrollments: true },
        },
      },
    });
  }

  public async findCourseByCode(organizationId: string, code: string): Promise<Course | null> {
    return prisma.course.findUnique({
      where: {
        organizationId_code: {
          organizationId,
          code,
        },
      },
    });
  }

  public async updateCourse(
    _organizationId: string,
    id: string,
    data: UpdateCourseDto
  ): Promise<Course> {
    return prisma.course.update({
      where: { id },
      data: {
        ...(data.title && { title: data.title }),
        ...(data.categoryId !== undefined && { categoryId: data.categoryId }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.level && { level: data.level }),
        ...(data.format && { format: data.format }),
        ...(data.status && { status: data.status }),
        ...(data.durationMinutes !== undefined && { durationMinutes: data.durationMinutes }),
        ...(data.passingScore !== undefined && { passingScore: data.passingScore }),
        ...(data.isMandatory !== undefined && { isMandatory: data.isMandatory }),
        ...(data.complianceType && { complianceType: data.complianceType }),
        ...(data.validityDays !== undefined && { validityDays: data.validityDays }),
        ...(data.thumbnailUrl !== undefined && { thumbnailUrl: data.thumbnailUrl }),
      },
      include: {
        category: true,
      },
    });
  }

  public async listCourses(
    organizationId: string,
    filters: CourseFilterQuery
  ): Promise<{ courses: Course[]; total: number }> {
    const page = filters.page ?? 1;
    const limit = filters.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.CourseWhereInput = {
      organizationId,
      ...(filters.categoryId && { categoryId: filters.categoryId }),
      ...(filters.level && { level: filters.level }),
      ...(filters.format && { format: filters.format }),
      ...(filters.status && { status: filters.status }),
      ...(filters.isMandatory !== undefined && { isMandatory: filters.isMandatory }),
      ...(filters.complianceType && { complianceType: filters.complianceType }),
      ...(filters.search && {
        OR: [
          { title: { contains: filters.search } },
          { code: { contains: filters.search } },
          { description: { contains: filters.search } },
        ],
      }),
    };

    const [courses, total] = await Promise.all([
      prisma.course.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          category: true,
          _count: { select: { enrollments: true, modules: true } },
        },
      }),
      prisma.course.count({ where }),
    ]);

    return { courses, total };
  }

  public async deleteCourse(_organizationId: string, id: string): Promise<Course> {
    return prisma.course.delete({
      where: { id },
    });
  }

  public async addModule(courseId: string, data: CreateCourseModuleDto): Promise<CourseModule> {
    return prisma.courseModule.create({
      data: {
        courseId,
        title: data.title,
        description: data.description,
        orderIndex: data.orderIndex ?? 0,
        durationMinutes: data.durationMinutes ?? 30,
      },
    });
  }

  public async addContent(moduleId: string, data: CreateCourseContentDto): Promise<CourseContent> {
    return prisma.courseContent.create({
      data: {
        moduleId,
        title: data.title,
        contentType: data.contentType,
        contentUrl: data.contentUrl,
        textBody: data.textBody,
        durationMinutes: data.durationMinutes ?? 10,
        orderIndex: data.orderIndex ?? 0,
        isMandatory: data.isMandatory ?? true,
        metadata: (data.metadata as Prisma.InputJsonValue) ?? undefined,
      },
    });
  }

  public async addAssessment(courseId: string, data: CreateCourseAssessmentDto): Promise<CourseAssessment> {
    return prisma.courseAssessment.create({
      data: {
        courseId,
        title: data.title,
        description: data.description,
        passingScore: data.passingScore ?? 70.0,
        durationMinutes: data.durationMinutes ?? 45,
        maxAttempts: data.maxAttempts ?? 3,
        isRequired: data.isRequired ?? true,
        questions: data.questions
          ? {
              create: data.questions.map((q, idx) => ({
                questionText: q.questionText,
                points: q.points ?? 1.0,
                options: (q.options as Prisma.InputJsonValue) ?? undefined,
                correctAnswer: q.correctAnswer,
                explanation: q.explanation,
                orderIndex: q.orderIndex ?? idx + 1,
              })),
            }
          : undefined,
      },
      include: {
        questions: true,
      },
    });
  }
}

export const coursesRepository = new CoursesRepository();
