import { AssessmentType, Prisma, PrismaClient } from '@prisma/client';
import crypto from 'crypto';
import { prisma as defaultPrisma } from '../../config/database';
import {
  AddAssessmentQuestionInput,
  CreateAssessmentTemplateInput,
  InviteAssessmentInput,
} from './assessments.types';

export class AssessmentsRepository {
  constructor(private readonly prisma: PrismaClient = defaultPrisma) {}

  public async createTemplate(organizationId: string, input: CreateAssessmentTemplateInput) {
    return this.prisma.assessmentTemplate.create({
      data: {
        organizationId,
        title: input.title,
        type: input.type,
        durationMinutes: input.durationMinutes ?? 60,
        passingScore: input.passingScore ?? 70.0,
        description: input.description,
        instructions: input.instructions,
      },
    });
  }

  public async findTemplateById(organizationId: string, id: string) {
    return this.prisma.assessmentTemplate.findFirst({
      where: { id, organizationId },
      include: {
        questions: { orderBy: { orderIndex: 'asc' } },
      },
    });
  }

  public async addQuestion(templateId: string, input: AddAssessmentQuestionInput) {
    return this.prisma.assessmentQuestion.create({
      data: {
        templateId,
        questionType: input.questionType,
        questionText: input.questionText,
        options: input.options ? (input.options as Prisma.InputJsonValue) : undefined,
        correctAnswer: input.correctAnswer,
        points: input.points ?? 10.0,
        difficulty: input.difficulty ?? 'MEDIUM',
        orderIndex: input.orderIndex ?? 0,
      },
    });
  }

  public async createAssessment(
    organizationId: string,
    template: { id: string; type: AssessmentType; durationMinutes: number },
    input: InviteAssessmentInput
  ) {
    const token = crypto.randomBytes(24).toString('hex');
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + (input.expiresInDays ?? 7));

    return this.prisma.assessment.create({
      data: {
        organizationId,
        applicationId: input.applicationId,
        templateId: template.id,
        assessmentType: template.type,
        status: 'PENDING',
        invitationToken: token,
        expiresAt,
      },
      include: {
        template: { select: { title: true, type: true, durationMinutes: true, passingScore: true } },
        application: {
          select: {
            id: true,
            applicationNumber: true,
            candidate: { select: { firstName: true, lastName: true, email: true } },
          },
        },
      },
    });
  }

  public async findAssessmentById(organizationId: string, id: string) {
    return this.prisma.assessment.findFirst({
      where: { id, organizationId },
      include: {
        template: {
          include: { questions: { orderBy: { orderIndex: 'asc' } } },
        },
        application: {
          include: {
            candidate: { select: { id: true, firstName: true, lastName: true, email: true } },
            requisition: { select: { id: true, title: true, requisitionNumber: true } },
          },
        },
        attempts: true,
        result: true,
      },
    });
  }

  public async recordAttemptAndResult(
    assessmentId: string,
    timeSpentSeconds: number,
    answers: Record<string, unknown>,
    codeSubmissions: Record<string, unknown> | undefined,
    gradingResult: {
      totalQuestions: number;
      correctAnswers: number;
      scoreEarned: number;
      maxScore: number;
      percentage: number;
      passed: boolean;
      breakdown: unknown;
    }
  ) {
    return this.prisma.$transaction(async (tx) => {
      await tx.assessmentAttempt.create({
        data: {
          assessmentId,
          answers: answers as Prisma.InputJsonValue,
          codeSubmissions: codeSubmissions ? (codeSubmissions as Prisma.InputJsonValue) : undefined,
          timeSpentSeconds,
          submittedAt: new Date(),
        },
      });

      const result = await tx.assessmentResult.create({
        data: {
          assessmentId,
          totalQuestions: gradingResult.totalQuestions,
          correctAnswers: gradingResult.correctAnswers,
          scoreEarned: gradingResult.scoreEarned,
          maxScore: gradingResult.maxScore,
          percentage: gradingResult.percentage,
          passed: gradingResult.passed,
          breakdown: gradingResult.breakdown as Prisma.InputJsonValue,
        },
      });

      const assessment = await tx.assessment.update({
        where: { id: assessmentId },
        data: {
          status: 'COMPLETED',
          score: gradingResult.scoreEarned,
          percentage: gradingResult.percentage,
          passed: gradingResult.passed,
          completedAt: new Date(),
        },
      });

      return { assessment, result };
    });
  }

  public async findManyAssessments(organizationId: string, query: { applicationId?: string; type?: AssessmentType }) {
    return this.prisma.assessment.findMany({
      where: {
        organizationId,
        ...(query.applicationId && { applicationId: query.applicationId }),
        ...(query.type && { assessmentType: query.type }),
      },
      orderBy: { createdAt: 'desc' },
      include: {
        template: { select: { title: true, type: true } },
        application: {
          select: {
            applicationNumber: true,
            candidate: { select: { firstName: true, lastName: true, email: true } },
          },
        },
        result: true,
      },
    });
  }

  public async listTemplates(organizationId: string) {
    return this.prisma.assessmentTemplate.findMany({
      where: { organizationId },
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { questions: true, assessments: true } },
      },
    });
  }
}

export const assessmentsRepository = new AssessmentsRepository();
