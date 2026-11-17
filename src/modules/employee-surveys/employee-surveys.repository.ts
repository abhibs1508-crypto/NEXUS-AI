import { Prisma, Survey, SurveyResponse } from '@prisma/client';
import { prisma } from '../../config/database';
import { CreateSurveyDto, ListSurveysQuery, SubmitSurveyResponseDto } from './employee-surveys.types';

export class EmployeeSurveysRepository {
  public async createSurvey(
    organizationId: string,
    data: CreateSurveyDto
  ): Promise<Survey> {
    return prisma.survey.create({
      data: {
        organizationId,
        title: data.title,
        description: data.description,
        surveyType: data.surveyType || 'ENGAGEMENT',
        status: 'ACTIVE',
        isAnonymous: data.isAnonymous !== undefined ? data.isAnonymous : true,
        startDate: data.startDate ? new Date(data.startDate) : new Date(),
        endDate: data.endDate ? new Date(data.endDate) : null,
        targetDepartmentId: data.targetDepartmentId,
        targetLocation: data.targetLocation,
        questions: data.questions && data.questions.length > 0 ? {
          create: data.questions.map((q, idx) => ({
            questionText: q.questionText,
            questionType: q.questionType,
            questionOrder: q.questionOrder !== undefined ? q.questionOrder : idx + 1,
            isRequired: q.isRequired !== undefined ? q.isRequired : true,
            optionsJson: q.optionsJson ? (q.optionsJson as unknown as Prisma.InputJsonValue) : Prisma.JsonNull,
            scaleMin: q.scaleMin,
            scaleMax: q.scaleMax,
          })),
        } : undefined,
      },
      include: {
        questions: { orderBy: { questionOrder: 'asc' } },
      },
    });
  }

  public async findSurveyById(organizationId: string, id: string): Promise<any> {
    return prisma.survey.findFirst({
      where: { id, organizationId },
      include: {
        questions: { orderBy: { questionOrder: 'asc' } },
        responses: {
          include: { answers: true },
        },
      },
    });
  }

  public async findSurveys(
    organizationId: string,
    query: ListSurveysQuery
  ): Promise<{ items: any[]; total: number }> {
    const where: Prisma.SurveyWhereInput = {
      organizationId,
      ...(query.surveyType ? { surveyType: query.surveyType } : {}),
      ...(query.status ? { status: query.status } : {}),
    };

    const page = query.page && query.page > 0 ? query.page : 1;
    const limit = query.limit && query.limit > 0 ? query.limit : 20;
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      prisma.survey.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          questions: { orderBy: { questionOrder: 'asc' } },
        },
      }),
      prisma.survey.count({ where }),
    ]);

    return { items, total };
  }

  public async submitResponse(
    surveyId: string,
    userId: string | null,
    departmentId: string | null,
    dto: SubmitSurveyResponseDto
  ): Promise<SurveyResponse> {
    return prisma.$transaction(async (tx) => {
      // 1. Create response
      const response = await tx.surveyResponse.create({
        data: {
          surveyId,
          userId,
          departmentId,
          answers: {
            create: dto.answers.map((a) => ({
              questionId: a.questionId,
              numericValue: a.numericValue,
              textValue: a.textValue,
              selectedOptions: a.selectedOptions ? (a.selectedOptions as unknown as Prisma.InputJsonValue) : Prisma.JsonNull,
            })),
          },
        },
        include: { answers: true },
      });

      // 2. Increment response count
      await tx.survey.update({
        where: { id: surveyId },
        data: { responseCount: { increment: 1 } },
      });

      return response;
    });
  }

  public async hasUserSubmitted(surveyId: string, userId: string): Promise<boolean> {
    const count = await prisma.surveyResponse.count({
      where: { surveyId, userId },
    });
    return count > 0;
  }
}

export const employeeSurveysRepository = new EmployeeSurveysRepository();
