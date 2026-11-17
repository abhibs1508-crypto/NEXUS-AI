import { AssessmentType, QuestionType } from '@prisma/client';

export interface CreateAssessmentTemplateInput {
  title: string;
  type: AssessmentType;
  durationMinutes?: number;
  passingScore?: number;
  description?: string;
  instructions?: string;
}

export interface AddAssessmentQuestionInput {
  questionType: QuestionType;
  questionText: string;
  options?: Array<{ id: string; text: string }>;
  correctAnswer?: string;
  points?: number;
  difficulty?: string;
  orderIndex?: number;
}

export interface InviteAssessmentInput {
  applicationId: string;
  templateId: string;
  durationMinutes?: number;
  expiresInDays?: number;
}

export interface SubmitAssessmentAttemptInput {
  answers: Record<string, string | string[]>;
  codeSubmissions?: Record<
    string,
    {
      code: string;
      language: string;
      executionResult?: {
        testsPassed: number;
        totalTests: number;
        executionTimeMs?: number;
        memoryKb?: number;
      };
    }
  >;
  timeSpentSeconds: number;
}
