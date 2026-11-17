import { SurveyQuestionType, SurveyStatus, SurveyType } from '@prisma/client';

export interface CreateSurveyDto {
  title: string;
  description?: string;
  surveyType?: SurveyType;
  isAnonymous?: boolean;
  startDate?: string;
  endDate?: string;
  targetDepartmentId?: string;
  targetLocation?: string;
  questions?: Array<{
    questionText: string;
    questionType: SurveyQuestionType;
    questionOrder?: number;
    isRequired?: boolean;
    optionsJson?: string[];
    scaleMin?: number;
    scaleMax?: number;
  }>;
}

export interface SubmitSurveyResponseDto {
  answers: Array<{
    questionId: string;
    numericValue?: number;
    textValue?: string;
    selectedOptions?: string[];
  }>;
}

export interface ListSurveysQuery {
  surveyType?: SurveyType;
  status?: SurveyStatus;
  page?: number;
  limit?: number;
}
