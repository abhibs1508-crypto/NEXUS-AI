import { Survey, SurveyResponse } from '@prisma/client';
import { BadRequestError, NotFoundError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { surveyAnalyticsEngine } from '../employee-experience-engines/survey-analytics.engine';
import { employeeSurveysRepository, EmployeeSurveysRepository } from './employee-surveys.repository';
import { CreateSurveyDto, ListSurveysQuery, SubmitSurveyResponseDto } from './employee-surveys.types';

export class EmployeeSurveysService {
  constructor(private readonly repository: EmployeeSurveysRepository = employeeSurveysRepository) {}

  public async createSurvey(
    organizationId: string,
    userId: string,
    dto: CreateSurveyDto
  ): Promise<Survey> {
    const survey = await this.repository.createSurvey(organizationId, dto);

    await auditService.record({
      organizationId,
      userId,
      action: 'SURVEY_CREATED',
      resource: 'Survey',
      resourceId: survey.id,
      newValue: { title: survey.title, surveyType: survey.surveyType },
    });

    return survey;
  }

  public async getSurveyById(organizationId: string, id: string): Promise<any> {
    const survey = await this.repository.findSurveyById(organizationId, id);
    if (!survey) {
      throw new NotFoundError('Survey not found', ErrorCode.SURVEY_NOT_FOUND);
    }
    return survey;
  }

  public async listSurveys(
    organizationId: string,
    query: ListSurveysQuery
  ): Promise<{ items: any[]; total: number }> {
    return this.repository.findSurveys(organizationId, query);
  }

  public async submitResponse(
    organizationId: string,
    surveyId: string,
    userId: string,
    departmentId: string | null,
    dto: SubmitSurveyResponseDto
  ): Promise<SurveyResponse> {
    const survey = await this.getSurveyById(organizationId, surveyId);

    if (survey.status !== 'ACTIVE') {
      throw new BadRequestError('Survey is no longer active');
    }

    // If survey is not anonymous, check duplicate submission
    if (!survey.isAnonymous) {
      const alreadySubmitted = await this.repository.hasUserSubmitted(surveyId, userId);
      if (alreadySubmitted) {
        throw new BadRequestError('You have already submitted a response for this survey', ErrorCode.SURVEY_ALREADY_SUBMITTED);
      }
    }

    const effectiveUserId = survey.isAnonymous ? null : userId;
    const response = await this.repository.submitResponse(surveyId, effectiveUserId, departmentId, dto);

    await auditService.record({
      organizationId,
      userId,
      action: 'SURVEY_COMPLETED',
      resource: 'SurveyResponse',
      resourceId: response.id,
      newValue: { surveyId },
    });

    return response;
  }

  public async getSurveyAnalytics(organizationId: string, surveyId: string): Promise<any> {
    const survey = await this.getSurveyById(organizationId, surveyId);

    const questionsSummary = (survey.questions || []).map((q: any) => {
      // Collect answers across all responses for this question
      const answersForQuestion = (survey.responses || []).flatMap((r: any) =>
        (r.answers || []).filter((a: any) => a.questionId === q.id)
      );

      return surveyAnalyticsEngine.aggregateQuestion(
        q.id,
        q.questionText,
        q.questionType,
        answersForQuestion
      );
    });

    // Compute overall satisfaction average if rating questions exist
    const ratingQuestions = questionsSummary.filter((q: any) => q.averageRating !== undefined);
    const overallSatisfactionScore = ratingQuestions.length > 0
      ? Math.round(
          (ratingQuestions.reduce((acc: number, q: any) => acc + (q.averageRating || 0), 0) /
            ratingQuestions.length) *
            20
        )
      : 80;

    const npsQuestion = questionsSummary.find((q: any) => q.npsScore !== undefined);

    return {
      surveyId: survey.id,
      title: survey.title,
      surveyType: survey.surveyType,
      totalResponses: survey.responseCount,
      overallSatisfactionScore,
      enpsScore: npsQuestion?.npsScore,
      questions: questionsSummary,
    };
  }
}

export const employeeSurveysService = new EmployeeSurveysService();
