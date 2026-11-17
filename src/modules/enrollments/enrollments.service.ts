import { CourseAssessmentAttempt, CourseEnrollment, CourseProgress } from '@prisma/client';
import { prisma } from '../../config/database';
import { AppError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { certificationEngine } from '../learning-engines/certification.engine';
import { enrollmentsRepository } from './enrollments.repository';
import {
  CourseEnrollmentWithDetails,
  CreateEnrollmentDto,
  EnrollmentFilterQuery,
  SubmitAssessmentAttemptDto,
  UpdateContentProgressDto,
} from './enrollments.types';

export class EnrollmentsService {
  public async enroll(
    organizationId: string,
    data: CreateEnrollmentDto,
    actorUserId: string,
    enrolledEmployeeId: string
  ): Promise<CourseEnrollment> {
    const existing = await enrollmentsRepository.findEnrollment(data.courseId, enrolledEmployeeId);
    if (existing) {
      throw AppError.conflict(ErrorCode.ALREADY_ENROLLED, 'Employee is already enrolled in this course');
    }

    const enrollment = await enrollmentsRepository.createEnrollment(
      organizationId,
      data,
      enrolledEmployeeId,
      actorUserId
    );

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'COURSE_ENROLLED',
      resource: 'CourseEnrollment',
      resourceId: enrollment.id,
      newValue: enrollment,
    });

    return enrollment;
  }

  public async getEnrollmentById(organizationId: string, id: string): Promise<CourseEnrollmentWithDetails> {
    const enrollment = await enrollmentsRepository.findEnrollmentById(id);
    if (!enrollment || enrollment.organizationId !== organizationId) {
      throw AppError.notFound(ErrorCode.ENROLLMENT_NOT_FOUND, 'Enrollment not found');
    }
    return enrollment;
  }

  public async updateProgress(
    organizationId: string,
    id: string,
    data: UpdateContentProgressDto,
    actorUserId: string
  ): Promise<{ progress: CourseProgress; enrollment: CourseEnrollment }> {
    const enrollment = await enrollmentsRepository.findEnrollmentById(id);
    if (!enrollment || enrollment.organizationId !== organizationId) {
      throw AppError.notFound(ErrorCode.ENROLLMENT_NOT_FOUND, 'Enrollment not found');
    }

    const progress = await enrollmentsRepository.updateProgressRecord(id, data);

    // Calculate updated completion percentage
    let totalContents = 0;
    for (const module of enrollment.course.modules ?? []) {
      totalContents += module.contents?.length ?? 0;
    }

    const completedProgressCount = await prisma.courseProgress.count({
      where: {
        enrollmentId: id,
        status: 'COMPLETED',
      },
    });

    const progressPercentage =
      totalContents > 0 ? Number(((completedProgressCount / totalContents) * 100).toFixed(1)) : 100.0;

    const isFullyCompleted = progressPercentage >= 100.0;
    const updatedEnrollment = await enrollmentsRepository.updateEnrollment(id, {
      progressPercentage,
      status: isFullyCompleted ? 'COMPLETED' : 'IN_PROGRESS',
      startedAt: enrollment.startedAt ?? new Date(),
      completedAt: isFullyCompleted ? new Date() : undefined,
    });

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'COURSE_PROGRESS_UPDATED',
      resource: 'CourseEnrollment',
      resourceId: id,
      newValue: { progressPercentage, status: updatedEnrollment.status },
    });

    return { progress, enrollment: updatedEnrollment };
  }

  public async submitAssessmentAttempt(
    organizationId: string,
    enrollmentId: string,
    assessmentId: string,
    data: SubmitAssessmentAttemptDto,
    actorUserId: string
  ): Promise<CourseAssessmentAttempt> {
    const enrollment = await enrollmentsRepository.findEnrollmentById(enrollmentId);
    if (!enrollment || enrollment.organizationId !== organizationId) {
      throw AppError.notFound(ErrorCode.ENROLLMENT_NOT_FOUND, 'Enrollment not found');
    }

    const assessment = await prisma.courseAssessment.findUnique({
      where: { id: assessmentId },
      include: { questions: true },
    });

    if (!assessment) {
      throw AppError.notFound(ErrorCode.COURSE_ASSESSMENT_NOT_FOUND, 'Course assessment not found');
    }

    const attemptsCount = await prisma.courseAssessmentAttempt.count({
      where: { assessmentId, enrollmentId },
    });

    if (attemptsCount >= assessment.maxAttempts) {
      throw AppError.badRequest(
        ErrorCode.ASSESSMENT_ATTEMPT_LIMIT_REACHED,
        `Maximum assessment attempt limit (${assessment.maxAttempts}) reached`
      );
    }

    // Grade answers
    const questionMap = new Map(assessment.questions.map((q) => [q.id, q]));
    let totalPointsAwarded = 0;
    let totalMaxPoints = 0;

    const resultsData = data.answers.map((ans) => {
      const q = questionMap.get(ans.questionId);
      const points = q?.points ?? 1.0;
      totalMaxPoints += points;

      const isCorrect = q ? q.correctAnswer.trim().toLowerCase() === ans.candidateAnswer.trim().toLowerCase() : false;
      const pointsAwarded = isCorrect ? points : 0.0;
      totalPointsAwarded += pointsAwarded;

      return {
        questionId: ans.questionId,
        candidateAnswer: ans.candidateAnswer,
        isCorrect,
        pointsAwarded,
      };
    });

    const scorePct = totalMaxPoints > 0 ? Number(((totalPointsAwarded / totalMaxPoints) * 100).toFixed(1)) : 100.0;
    const passed = scorePct >= assessment.passingScore;

    const attempt = await enrollmentsRepository.recordAssessmentAttempt(
      assessmentId,
      enrollmentId,
      enrollment.employeeId,
      scorePct,
      passed,
      resultsData
    );

    // If passed, update enrollment and issue certificate if course has certification
    if (passed) {
      await enrollmentsRepository.updateEnrollment(enrollmentId, {
        score: scorePct,
        certificateIssued: true,
        status: 'COMPLETED',
        completedAt: new Date(),
      });

      // Find any linked certification
      const cert = await prisma.certification.findFirst({
        where: { courseId: enrollment.courseId, organizationId },
      });

      if (cert) {
        const issueResult = certificationEngine.issueCertificate(
          {
            examScore: scorePct,
            passingScore: cert.passingScore,
            validityMonths: cert.validityMonths,
          },
          enrollment.employee.employeeCode
        );

        await prisma.employeeCertification.create({
          data: {
            organizationId,
            employeeId: enrollment.employeeId,
            certificationId: cert.id,
            certificateNumber: issueResult.certificateNumber,
            issueDate: issueResult.issueDate,
            expiryDate: issueResult.expiryDate,
            status: issueResult.status,
            verificationStatus: 'VERIFIED',
            verifiedById: enrollment.employeeId,
            verifiedAt: new Date(),
            credentialUrl: `https://verify.nexus-ai.io/credentials/${issueResult.certificateNumber}`,
          },
        });
      }
    }

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'COURSE_ASSESSMENT_ATTEMPT_SUBMITTED',
      resource: 'CourseAssessmentAttempt',
      resourceId: attempt.id,
      newValue: { scorePct, passed },
    });

    return attempt;
  }

  public async listEnrollments(
    organizationId: string,
    filters: EnrollmentFilterQuery
  ): Promise<{ enrollments: CourseEnrollment[]; total: number }> {
    return enrollmentsRepository.listEnrollments(organizationId, filters);
  }
}

export const enrollmentsService = new EnrollmentsService();
