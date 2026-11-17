import { EmployeeFeedback } from '@prisma/client';
import { NotFoundError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { employeeFeedbackRepository, EmployeeFeedbackRepository } from './employee-feedback.repository';
import { ActionFeedbackDto, ListFeedbackQuery, SubmitFeedbackDto } from './employee-feedback.types';

export class EmployeeFeedbackService {
  constructor(private readonly repository: EmployeeFeedbackRepository = employeeFeedbackRepository) {}

  public async submitFeedback(
    organizationId: string,
    senderId: string,
    dto: SubmitFeedbackDto
  ): Promise<EmployeeFeedback> {
    const effectiveSenderId = dto.isAnonymous ? null : senderId;

    // Simple heuristic sentiment scoring based on keywords (0 to 100)
    let sentimentScore = 75;
    const lower = dto.content.toLowerCase();
    if (lower.includes('great') || lower.includes('excellent') || lower.includes('love') || lower.includes('thank')) {
      sentimentScore = 90;
    } else if (lower.includes('issue') || lower.includes('bad') || lower.includes('frustrated') || lower.includes('poor')) {
      sentimentScore = 40;
    }

    const feedback = await this.repository.createFeedback(organizationId, effectiveSenderId, dto, sentimentScore);

    await auditService.record({
      organizationId,
      userId: effectiveSenderId,
      action: 'FEEDBACK_SUBMITTED',
      resource: 'EmployeeFeedback',
      resourceId: feedback.id,
      newValue: { category: feedback.category, feedbackType: feedback.feedbackType },
    });

    return feedback;
  }

  public async getFeedbackById(organizationId: string, id: string): Promise<EmployeeFeedback> {
    const feedback = await this.repository.findFeedbackById(organizationId, id);
    if (!feedback) {
      throw new NotFoundError('Feedback not found', ErrorCode.FEEDBACK_NOT_FOUND);
    }
    return feedback;
  }

  public async listFeedback(
    organizationId: string,
    query: ListFeedbackQuery
  ): Promise<{ items: EmployeeFeedback[]; total: number }> {
    return this.repository.findFeedback(organizationId, query);
  }

  public async actionFeedback(
    organizationId: string,
    id: string,
    dto: ActionFeedbackDto
  ): Promise<EmployeeFeedback> {
    await this.getFeedbackById(organizationId, id);
    return this.repository.updateAction(organizationId, id, dto);
  }
}

export const employeeFeedbackService = new EmployeeFeedbackService();
