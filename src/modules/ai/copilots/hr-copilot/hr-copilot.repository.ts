import { prisma } from '../../../../config/database';
import {
  AiConversation,
  AiMessage,
  AiPromptExecution,
  AiCopilotFeedback,
  AiConversationStatus,
  AiMessageRole,
} from './hr-copilot.types';
import { SearchCitation } from '../../ai-shared/ai.types';

export class HrCopilotRepository {
  // ==========================================
  // CONVERSATION PERSISTENCE
  // ==========================================

  public async createConversation(
    organizationId: string,
    userId: string,
    title?: string
  ): Promise<AiConversation> {
    return prisma.aiConversation.create({
      data: {
        organizationId,
        userId,
        title: title ?? 'HR Copilot Inquiry',
        status: AiConversationStatus.ACTIVE,
        startedAt: new Date(),
      },
    });
  }

  public async findConversationById(
    organizationId: string,
    id: string
  ): Promise<(AiConversation & { messages: AiMessage[] }) | null> {
    return prisma.aiConversation.findFirst({
      where: { id, organizationId },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });
  }

  public async listUserConversations(
    organizationId: string,
    userId: string,
    limit = 20
  ): Promise<AiConversation[]> {
    return prisma.aiConversation.findMany({
      where: { organizationId, userId },
      orderBy: { updatedAt: 'desc' },
      take: limit,
      include: {
        messages: {
          take: 1,
          orderBy: { createdAt: 'desc' },
        },
      },
    });
  }

  public async closeConversation(_organizationId: string, id: string): Promise<AiConversation> {
    return prisma.aiConversation.update({
      where: { id },
      data: {
        status: AiConversationStatus.CLOSED,
        endedAt: new Date(),
      },
    });
  }

  // ==========================================
  // MESSAGE STORAGE
  // ==========================================

  public async createMessage(data: {
    conversationId: string;
    role: AiMessageRole;
    content: string;
    tokens?: number;
    citations?: SearchCitation[];
    confidenceScore?: number;
  }): Promise<AiMessage> {
    return prisma.aiMessage.create({
      data: {
        conversationId: data.conversationId,
        role: data.role,
        content: data.content,
        tokens: data.tokens ?? 0,
        citations: data.citations ? JSON.parse(JSON.stringify(data.citations)) : undefined,
        confidenceScore: data.confidenceScore,
      },
    });
  }

  public async findMessagesByConversation(
    conversationId: string,
    limit = 50
  ): Promise<AiMessage[]> {
    return prisma.aiMessage.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'asc' },
      take: limit,
      include: {
        feedbacks: true,
      },
    });
  }

  // ==========================================
  // PROMPT EXECUTION & FEEDBACK
  // ==========================================

  public async logPromptExecution(data: {
    organizationId: string;
    userId?: string;
    promptTemplate: string;
    query: string;
    retrievedDocuments?: unknown;
    executionTime: number;
    model: string;
  }): Promise<AiPromptExecution> {
    return prisma.aiPromptExecution.create({
      data: {
        organizationId: data.organizationId,
        userId: data.userId,
        promptTemplate: data.promptTemplate,
        query: data.query,
        retrievedDocuments: data.retrievedDocuments
          ? JSON.parse(JSON.stringify(data.retrievedDocuments))
          : undefined,
        executionTime: data.executionTime,
        model: data.model,
      },
    });
  }

  public async createFeedback(data: {
    messageId: string;
    userId: string;
    rating: number;
    comments?: string;
  }): Promise<AiCopilotFeedback> {
    return prisma.aiCopilotFeedback.create({
      data: {
        messageId: data.messageId,
        userId: data.userId,
        rating: data.rating,
        comments: data.comments,
      },
    });
  }

  // ==========================================
  // ENTERPRISE DATA LOOKUPS FOR RAG GROUNDING
  // ==========================================

  public async getEmployeeFullProfile(organizationId: string, employeeIdOrCode: string) {
    return prisma.employee.findFirst({
      where: {
        organizationId,
        OR: [{ id: employeeIdOrCode }, { employeeCode: employeeIdOrCode }],
      },
      include: {
        user: true,
        department: true,
        designation: true,
        skills: true,
        goals: { take: 5, orderBy: { createdAt: 'desc' } },
        courseEnrollments: {
          take: 5,
          orderBy: { createdAt: 'desc' },
          include: { course: true },
        },
        employeeCertifications: { take: 5, orderBy: { createdAt: 'desc' } },
      },
    });
  }

  public async getWorkforceAggregates(organizationId: string) {
    const [totalEmployees, totalCourses, certifiedCount] = await Promise.all([
      prisma.employee.count({ where: { organizationId, status: 'ACTIVE' } }),
      prisma.course.count({ where: { organizationId } }),
      prisma.employeeCertification.count({
        where: { employee: { organizationId }, status: 'ACTIVE' },
      }),
    ]);

    return {
      totalEmployees,
      totalCourses,
      certifiedCount,
    };
  }

  public async getAvailableCourses(organizationId: string, limit = 10) {
    return prisma.course.findMany({
      where: { organizationId },
      include: { category: true },
      take: limit,
      orderBy: { createdAt: 'desc' },
    });
  }
}
