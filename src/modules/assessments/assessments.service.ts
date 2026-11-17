import { AppError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { candidatesRepository } from '../candidates/candidates.repository';
import {
  AssessmentScoringEngine,
  QuestionSubmission,
} from '../recruitment-engines/assessment-scoring.engine';
import { AssessmentsRepository, assessmentsRepository } from './assessments.repository';
import {
  AddAssessmentQuestionInput,
  CreateAssessmentTemplateInput,
  InviteAssessmentInput,
  SubmitAssessmentAttemptInput,
} from './assessments.types';

export class AssessmentsService {
  constructor(private readonly repository: AssessmentsRepository = assessmentsRepository) {}

  public async createTemplate(
    organizationId: string,
    input: CreateAssessmentTemplateInput,
    actorUserId?: string
  ) {
    const template = await this.repository.createTemplate(organizationId, input);

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'assessment_template.created',
      resource: 'assessment_templates',
      resourceId: template.id,
      newValue: { title: template.title, type: template.type },
    });

    return template;
  }

  public async getTemplateById(organizationId: string, id: string) {
    const template = await this.repository.findTemplateById(organizationId, id);
    if (!template) {
      throw AppError.notFound(
        ErrorCode.ASSESSMENT_TEMPLATE_NOT_FOUND,
        `Assessment template with id '${id}' not found.`
      );
    }
    return template;
  }

  public async addQuestion(
    organizationId: string,
    templateId: string,
    input: AddAssessmentQuestionInput,
    actorUserId?: string
  ) {
    await this.getTemplateById(organizationId, templateId);
    const question = await this.repository.addQuestion(templateId, input);

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'assessment_question.added',
      resource: 'assessment_questions',
      resourceId: question.id,
      newValue: { templateId, questionType: question.questionType },
    });

    return question;
  }

  public async inviteCandidate(
    organizationId: string,
    input: InviteAssessmentInput,
    actorUserId?: string,
    actorName?: string
  ) {
    const template = await this.getTemplateById(organizationId, input.templateId);
    const assessment = await this.repository.createAssessment(organizationId, template, input);

    // Track activity timeline
    const candidateId = (assessment.application as { candidateId?: string })?.candidateId;
    if (candidateId) {
      await candidatesRepository.addActivity(
        organizationId,
        candidateId,
        'ASSESSMENT_INVITED',
        actorUserId,
        actorName,
        'RECRUITER',
        `Invited to take assessment '${template.title}' (${template.type}).`,
        { assessmentId: assessment.id, templateId: template.id }
      );
    }

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'assessment.invited',
      resource: 'assessments',
      resourceId: assessment.id,
      newValue: { templateId: template.id, applicationId: input.applicationId },
    });

    return assessment;
  }

  public async getAssessmentById(organizationId: string, id: string) {
    const assessment = await this.repository.findAssessmentById(organizationId, id);
    if (!assessment) {
      throw AppError.notFound(
        ErrorCode.ASSESSMENT_NOT_FOUND,
        `Assessment with id '${id}' not found.`
      );
    }
    return assessment;
  }

  public async submitAttempt(
    organizationId: string,
    id: string,
    input: SubmitAssessmentAttemptInput
  ) {
    const assessment = await this.getAssessmentById(organizationId, id);
    if (assessment.status === 'COMPLETED') {
      throw AppError.conflict(
        ErrorCode.ASSESSMENT_ALREADY_SUBMITTED,
        'Assessment has already been submitted and scored.'
      );
    }

    const questions = assessment.template.questions;
    const submissions: QuestionSubmission[] = questions.map((q) => ({
      questionId: q.id,
      questionType: q.questionType,
      maxPoints: q.points,
      candidateAnswer: input.answers[q.id],
      correctAnswer: q.correctAnswer ?? undefined,
      codingResult: input.codeSubmissions?.[q.id]?.executionResult,
    }));

    // Execute Assessment Scoring Engine
    const grading = AssessmentScoringEngine.gradeAssessment({
      passingScore: assessment.template.passingScore,
      durationMinutes: assessment.template.durationMinutes,
      timeSpentSeconds: input.timeSpentSeconds,
      submissions,
    });

    const record = await this.repository.recordAttemptAndResult(
      id,
      input.timeSpentSeconds,
      input.answers,
      input.codeSubmissions,
      grading
    );

    // Record activity on candidate timeline
    const candidateId = assessment.application?.candidate?.id;
    if (candidateId) {
      await candidatesRepository.addActivity(
        organizationId,
        candidateId,
        'ASSESSMENT_COMPLETED',
        undefined,
        `${assessment.application.candidate.firstName} ${assessment.application.candidate.lastName}`,
        'CANDIDATE',
        `Completed assessment '${assessment.template.title}'. Scored ${grading.percentage}% (${grading.passed ? 'PASSED' : 'FAILED'}).`,
        { assessmentId: id, score: grading.percentage, passed: grading.passed }
      );
    }

    await auditService.record({
      organizationId,
      action: 'assessment.completed',
      resource: 'assessments',
      resourceId: id,
      newValue: { percentage: grading.percentage, passed: grading.passed },
    });

    return {
      assessment: record.assessment,
      result: record.result,
      grading,
    };
  }

  public async listAssessments(organizationId: string, query: Record<string, unknown>) {
    return this.repository.findManyAssessments(organizationId, query);
  }

  public async listTemplates(organizationId: string) {
    return this.repository.listTemplates(organizationId);
  }
}

export const assessmentsService = new AssessmentsService();
