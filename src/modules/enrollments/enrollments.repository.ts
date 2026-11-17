import { CourseEnrollment, CourseProgress, CourseAssessmentAttempt, Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import {
  CourseEnrollmentWithDetails,
  CreateEnrollmentDto,
  EnrollmentFilterQuery,
  UpdateContentProgressDto,
} from './enrollments.types';

export class EnrollmentsRepository {
  public async createEnrollment(
    organizationId: string,
    data: CreateEnrollmentDto,
    enrolledEmployeeId: string,
    enrolledBy?: string
  ): Promise<CourseEnrollment> {
    return prisma.courseEnrollment.create({
      data: {
        organizationId,
        courseId: data.courseId,
        employeeId: enrolledEmployeeId,
        enrolledBy,
        enrollmentType: data.enrollmentType ?? 'SELF',
        status: 'ENROLLED',
        dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
      },
      include: {
        course: true,
      },
    });
  }

  public async findEnrollment(courseId: string, employeeId: string): Promise<CourseEnrollment | null> {
    return prisma.courseEnrollment.findUnique({
      where: {
        courseId_employeeId: {
          courseId,
          employeeId,
        },
      },
    });
  }

  public async findEnrollmentById(id: string): Promise<CourseEnrollmentWithDetails | null> {
    return prisma.courseEnrollment.findUnique({
      where: { id },
      include: {
        course: {
          include: {
            modules: {
              include: { contents: true },
            },
            assessments: {
              include: { questions: true },
            },
          },
        },
        employee: {
          include: { user: true },
        },
        progressList: true,
        assessmentAttempts: {
          include: { results: true },
        },
      },
    });
  }

  public async updateProgressRecord(
    enrollmentId: string,
    data: UpdateContentProgressDto
  ): Promise<CourseProgress> {
    const isCompleted = data.status === 'COMPLETED';
    return prisma.courseProgress.upsert({
      where: {
        enrollmentId_contentId: {
          enrollmentId,
          contentId: data.contentId,
        },
      },
      update: {
        status: data.status,
        timeSpentMinutes: { increment: data.timeSpentMinutes ?? 0 },
        lastAccessedAt: new Date(),
        completedAt: isCompleted ? new Date() : undefined,
      },
      create: {
        enrollmentId,
        contentId: data.contentId,
        status: data.status,
        timeSpentMinutes: data.timeSpentMinutes ?? 0,
        lastAccessedAt: new Date(),
        completedAt: isCompleted ? new Date() : undefined,
      },
    });
  }

  public async updateEnrollment(
    id: string,
    data: Partial<CourseEnrollment>
  ): Promise<CourseEnrollment> {
    return prisma.courseEnrollment.update({
      where: { id },
      data: data as Prisma.CourseEnrollmentUpdateInput,
      include: { course: true },
    });
  }

  public async listEnrollments(
    organizationId: string,
    filters: EnrollmentFilterQuery
  ): Promise<{ enrollments: CourseEnrollment[]; total: number }> {
    const page = filters.page ?? 1;
    const limit = filters.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.CourseEnrollmentWhereInput = {
      organizationId,
      ...(filters.courseId && { courseId: filters.courseId }),
      ...(filters.employeeId && { employeeId: filters.employeeId }),
      ...(filters.status && { status: filters.status }),
    };

    const [enrollments, total] = await Promise.all([
      prisma.courseEnrollment.findMany({
        where,
        skip,
        take: limit,
        orderBy: { enrolledAt: 'desc' },
        include: {
          course: true,
          employee: { include: { user: true } },
        },
      }),
      prisma.courseEnrollment.count({ where }),
    ]);

    return { enrollments, total };
  }

  public async recordAssessmentAttempt(
    assessmentId: string,
    enrollmentId: string,
    employeeId: string,
    score: number,
    passed: boolean,
    resultsData: {
      questionId: string;
      candidateAnswer: string;
      isCorrect: boolean;
      pointsAwarded: number;
    }[]
  ): Promise<CourseAssessmentAttempt> {
    const existingCount = await prisma.courseAssessmentAttempt.count({
      where: { assessmentId, enrollmentId },
    });

    return prisma.courseAssessmentAttempt.create({
      data: {
        assessmentId,
        enrollmentId,
        employeeId,
        attemptNumber: existingCount + 1,
        score,
        passed,
        completedAt: new Date(),
        results: {
          create: resultsData,
        },
      },
      include: {
        results: true,
      },
    });
  }
}

export const enrollmentsRepository = new EnrollmentsRepository();
