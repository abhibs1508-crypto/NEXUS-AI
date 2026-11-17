import { EmployeeFeedback, Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { ActionFeedbackDto, ListFeedbackQuery, SubmitFeedbackDto } from './employee-feedback.types';

export class EmployeeFeedbackRepository {
  public async createFeedback(
    organizationId: string,
    senderId: string | null,
    data: SubmitFeedbackDto,
    sentimentScore: number
  ): Promise<EmployeeFeedback> {
    return prisma.employeeFeedback.create({
      data: {
        organizationId,
        senderId,
        recipientId: data.recipientId,
        feedbackType: data.feedbackType || 'PEER',
        category: data.category,
        content: data.content,
        isAnonymous: data.isAnonymous || false,
        sentimentScore,
        status: 'SUBMITTED',
      },
    });
  }

  public async findFeedbackById(organizationId: string, id: string): Promise<EmployeeFeedback | null> {
    return prisma.employeeFeedback.findFirst({
      where: { id, organizationId },
    });
  }

  public async findFeedback(
    organizationId: string,
    query: ListFeedbackQuery
  ): Promise<{ items: EmployeeFeedback[]; total: number }> {
    const where: Prisma.EmployeeFeedbackWhereInput = {
      organizationId,
      ...(query.feedbackType ? { feedbackType: query.feedbackType } : {}),
      ...(query.category ? { category: query.category } : {}),
      ...(query.status ? { status: query.status } : {}),
      ...(query.recipientId ? { recipientId: query.recipientId } : {}),
    };

    const page = query.page && query.page > 0 ? query.page : 1;
    const limit = query.limit && query.limit > 0 ? query.limit : 20;
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      prisma.employeeFeedback.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.employeeFeedback.count({ where }),
    ]);

    return { items, total };
  }

  public async updateAction(
    _organizationId: string,
    id: string,
    data: ActionFeedbackDto
  ): Promise<EmployeeFeedback> {
    return prisma.employeeFeedback.update({
      where: { id },
      data: {
        status: data.status,
        actionNotes: data.actionNotes,
      },
    });
  }
}

export const employeeFeedbackRepository = new EmployeeFeedbackRepository();
