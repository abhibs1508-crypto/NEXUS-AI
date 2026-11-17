import { prisma } from '../../../../config/database';
import {
  AiHiringRecommendationType,
  AiConversationStatus,
  AiMessageRole,
} from './recruiter-copilot.types';
import { SearchCitation } from '../../ai-shared/ai.types';

export class RecruiterCopilotRepository {
  // ==========================================
  // CANDIDATE & REQUISITION DATA LOOKUPS
  // ==========================================

  public async getCandidateFullProfile(organizationId: string, candidateId: string) {
    return prisma.candidate.findFirst({
      where: {
        organizationId,
        OR: [{ id: candidateId }, { email: candidateId }],
      },
      include: {
        applications: {
          include: {
            requisition: true,
            stages: { orderBy: { stageIndex: 'asc' } },
            assessments: true,
            interviews: {
              include: {
                feedbacks: true,
                panelMembers: { include: { employee: { include: { user: true } } } },
              },
            },
            jobOffer: true,
          },
        },
        documents: true,
        activities: { take: 5, orderBy: { createdAt: 'desc' } },
      },
    });
  }

  public async getRequisitionDetails(organizationId: string, requisitionId: string) {
    return prisma.jobRequisition.findFirst({
      where: {
        organizationId,
        OR: [{ id: requisitionId }, { requisitionNumber: requisitionId }],
      },
      include: {
        department: true,
        designation: true,
        hiringManager: { include: { user: true } },
        applications: {
          take: 10,
          include: {
            candidate: true,
          },
        },
      },
    });
  }

  public async getCandidatesByIds(organizationId: string, candidateIds: string[]) {
    return prisma.candidate.findMany({
      where: {
        organizationId,
        id: { in: candidateIds },
      },
      include: {
        applications: {
          include: {
            requisition: true,
            interviews: {
              include: { feedbacks: true },
            },
          },
        },
      },
    });
  }

  public async getRecruitmentPipelineStats(organizationId: string) {
    const [candidatesCount, requisitionsCount, applicationsCount, interviewsCount] =
      await Promise.all([
        prisma.candidate.count({ where: { organizationId } }),
        prisma.jobRequisition.count({ where: { organizationId } }),
        prisma.application.count({ where: { organizationId } }),
        prisma.interviewSchedule.count({ where: { organizationId } }),
      ]);

    return {
      candidatesCount,
      requisitionsCount,
      applicationsCount,
      interviewsCount,
    };
  }

  // ==========================================
  // CANDIDATE ANALYSIS PERSISTENCE
  // ==========================================

  public async saveCandidateAnalysis(data: {
    organizationId: string;
    candidateId: string;
    summary: string;
    skills?: unknown;
    experienceYears?: number;
    experienceBreakdown?: unknown;
    certifications?: unknown;
    education?: unknown;
    strengths?: unknown;
    weaknesses?: unknown;
    rawAnalysis?: unknown;
  }) {
    return prisma.aiCandidateAnalysis.create({
      data: {
        organizationId: data.organizationId,
        candidateId: data.candidateId,
        summary: data.summary,
        skills: data.skills ? JSON.parse(JSON.stringify(data.skills)) : undefined,
        experienceYears: data.experienceYears,
        experienceBreakdown: data.experienceBreakdown
          ? JSON.parse(JSON.stringify(data.experienceBreakdown))
          : undefined,
        certifications: data.certifications
          ? JSON.parse(JSON.stringify(data.certifications))
          : undefined,
        education: data.education ? JSON.parse(JSON.stringify(data.education)) : undefined,
        strengths: data.strengths ? JSON.parse(JSON.stringify(data.strengths)) : undefined,
        weaknesses: data.weaknesses ? JSON.parse(JSON.stringify(data.weaknesses)) : undefined,
        rawAnalysis: data.rawAnalysis ? JSON.parse(JSON.stringify(data.rawAnalysis)) : undefined,
      },
    });
  }

  public async findLatestCandidateAnalysis(organizationId: string, candidateId: string) {
    return prisma.aiCandidateAnalysis.findFirst({
      where: { organizationId, candidateId },
      orderBy: { createdAt: 'desc' },
    });
  }

  // ==========================================
  // CANDIDATE MATCH PERSISTENCE
  // ==========================================

  public async saveCandidateMatch(data: {
    organizationId: string;
    candidateId: string;
    requisitionId: string;
    matchScore: number;
    skillMatchScore: number;
    experienceMatchScore: number;
    certificationMatchScore: number;
    matchedSkills?: unknown;
    missingSkills?: unknown;
    recommendation: AiHiringRecommendationType;
    rationale: string;
  }) {
    return prisma.aiCandidateMatch.upsert({
      where: {
        organizationId_candidateId_requisitionId: {
          organizationId: data.organizationId,
          candidateId: data.candidateId,
          requisitionId: data.requisitionId,
        },
      },
      update: {
        matchScore: data.matchScore,
        skillMatchScore: data.skillMatchScore,
        experienceMatchScore: data.experienceMatchScore,
        certificationMatchScore: data.certificationMatchScore,
        matchedSkills: data.matchedSkills ? JSON.parse(JSON.stringify(data.matchedSkills)) : undefined,
        missingSkills: data.missingSkills ? JSON.parse(JSON.stringify(data.missingSkills)) : undefined,
        recommendation: data.recommendation,
        rationale: data.rationale,
      },
      create: {
        organizationId: data.organizationId,
        candidateId: data.candidateId,
        requisitionId: data.requisitionId,
        matchScore: data.matchScore,
        skillMatchScore: data.skillMatchScore,
        experienceMatchScore: data.experienceMatchScore,
        certificationMatchScore: data.certificationMatchScore,
        matchedSkills: data.matchedSkills ? JSON.parse(JSON.stringify(data.matchedSkills)) : undefined,
        missingSkills: data.missingSkills ? JSON.parse(JSON.stringify(data.missingSkills)) : undefined,
        recommendation: data.recommendation,
        rationale: data.rationale,
      },
    });
  }

  public async findCandidateMatch(
    organizationId: string,
    candidateId: string,
    requisitionId: string
  ) {
    return prisma.aiCandidateMatch.findUnique({
      where: {
        organizationId_candidateId_requisitionId: {
          organizationId,
          candidateId,
          requisitionId,
        },
      },
    });
  }

  // ==========================================
  // CANDIDATE COMPARISON PERSISTENCE
  // ==========================================

  public async saveCandidateComparison(data: {
    organizationId: string;
    requisitionId?: string;
    candidateIds: string[];
    comparisonMatrix: unknown;
    recommendedCandidateId?: string;
    summary: string;
  }) {
    return prisma.aiCandidateComparison.create({
      data: {
        organizationId: data.organizationId,
        requisitionId: data.requisitionId,
        candidateIds: JSON.parse(JSON.stringify(data.candidateIds)),
        comparisonMatrix: JSON.parse(JSON.stringify(data.comparisonMatrix)),
        recommendedCandidateId: data.recommendedCandidateId,
        summary: data.summary,
      },
    });
  }

  // ==========================================
  // INTERVIEW QUESTION SET PERSISTENCE
  // ==========================================

  public async saveInterviewQuestionSet(data: {
    organizationId: string;
    candidateId: string;
    requisitionId?: string;
    technicalQuestions?: unknown;
    behavioralQuestions?: unknown;
    scenarioQuestions?: unknown;
    leadershipQuestions?: unknown;
    roleSpecificQuestions?: unknown;
    focusAreas?: unknown;
  }) {
    return prisma.aiInterviewQuestionSet.create({
      data: {
        organizationId: data.organizationId,
        candidateId: data.candidateId,
        requisitionId: data.requisitionId,
        technicalQuestions: data.technicalQuestions
          ? JSON.parse(JSON.stringify(data.technicalQuestions))
          : undefined,
        behavioralQuestions: data.behavioralQuestions
          ? JSON.parse(JSON.stringify(data.behavioralQuestions))
          : undefined,
        scenarioQuestions: data.scenarioQuestions
          ? JSON.parse(JSON.stringify(data.scenarioQuestions))
          : undefined,
        leadershipQuestions: data.leadershipQuestions
          ? JSON.parse(JSON.stringify(data.leadershipQuestions))
          : undefined,
        roleSpecificQuestions: data.roleSpecificQuestions
          ? JSON.parse(JSON.stringify(data.roleSpecificQuestions))
          : undefined,
        focusAreas: data.focusAreas ? JSON.parse(JSON.stringify(data.focusAreas)) : undefined,
      },
    });
  }

  // ==========================================
  // HIRING RECOMMENDATION PERSISTENCE
  // ==========================================

  public async saveHiringRecommendation(data: {
    organizationId: string;
    candidateId: string;
    requisitionId: string;
    recommendation: AiHiringRecommendationType;
    confidenceScore: number;
    reasoning: string;
    scorecard?: unknown;
    riskFactors?: unknown;
    nextSteps?: unknown;
  }) {
    return prisma.aiHiringRecommendation.create({
      data: {
        organizationId: data.organizationId,
        candidateId: data.candidateId,
        requisitionId: data.requisitionId,
        recommendation: data.recommendation,
        confidenceScore: data.confidenceScore,
        reasoning: data.reasoning,
        scorecard: data.scorecard ? JSON.parse(JSON.stringify(data.scorecard)) : undefined,
        riskFactors: data.riskFactors ? JSON.parse(JSON.stringify(data.riskFactors)) : undefined,
        nextSteps: data.nextSteps ? JSON.parse(JSON.stringify(data.nextSteps)) : undefined,
      },
    });
  }

  // ==========================================
  // CONVERSATION & PROMPT AUDIT LOGS
  // ==========================================

  public async createConversation(
    organizationId: string,
    userId: string,
    title?: string
  ) {
    return prisma.aiConversation.create({
      data: {
        organizationId,
        userId,
        title: title ?? 'Recruiter Copilot Inquiry',
        status: AiConversationStatus.ACTIVE,
        startedAt: new Date(),
      },
    });
  }

  public async findConversationById(organizationId: string, id: string) {
    return prisma.aiConversation.findFirst({
      where: { id, organizationId },
      include: {
        messages: { orderBy: { createdAt: 'asc' } },
      },
    });
  }

  public async listUserConversations(organizationId: string, userId: string, limit = 20) {
    return prisma.aiConversation.findMany({
      where: { organizationId, userId },
      orderBy: { updatedAt: 'desc' },
      take: limit,
      include: {
        messages: { take: 1, orderBy: { createdAt: 'desc' } },
      },
    });
  }

  public async createMessage(data: {
    conversationId: string;
    role: AiMessageRole;
    content: string;
    tokens?: number;
    citations?: SearchCitation[];
    confidenceScore?: number;
  }) {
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

  public async logPromptExecution(data: {
    organizationId: string;
    userId?: string;
    promptTemplate: string;
    query: string;
    retrievedDocuments?: unknown;
    executionTime: number;
    model: string;
  }) {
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
  }) {
    return prisma.aiCopilotFeedback.create({
      data: {
        messageId: data.messageId,
        userId: data.userId,
        rating: data.rating,
        comments: data.comments,
      },
    });
  }
}
