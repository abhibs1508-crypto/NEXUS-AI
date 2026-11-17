import { prisma } from '../../../../config/database';
import {
  AiExecutiveIntent,
  AiOrganizationHealthLevel,
  AiWorkforceRiskTier,
  AiStrategicDomain,
} from './executive-copilot.types';

export class ExecutiveCopilotRepository {
  // ==========================================
  // CROSS-ENTERPRISE WORKFORCE TELEMETRY
  // ==========================================

  public async getOrganizationSummary(organizationId: string) {
    const [org, totalEmployees, totalDepartments, activeRequisitions, totalCourses] = await Promise.all([
      prisma.organization.findUnique({
        where: { id: organizationId },
        select: { id: true, name: true, slug: true },
      }),
      prisma.employee.count({
        where: { organizationId, status: 'ACTIVE' },
      }),
      prisma.department.count({
        where: { organizationId },
      }),
      prisma.jobRequisition.count({
        where: { organizationId, status: 'OPEN' },
      }),
      prisma.course.count({
        where: { organizationId, status: 'PUBLISHED' },
      }),
    ]);

    return {
      organization: org,
      totalEmployees,
      totalDepartments,
      activeRequisitions,
      totalCourses,
    };
  }

  public async getDepartmentWorkforceBreakdown(organizationId: string) {
    return prisma.department.findMany({
      where: { organizationId },
      include: {
        employees: {
          where: { status: 'ACTIVE' },
          include: {
            user: true,
            designation: true,
            goals: { take: 5, orderBy: { createdAt: 'desc' } },
            leaveRequests: { take: 5, orderBy: { createdAt: 'desc' } },
            aiAttritionAssessments: { take: 1, orderBy: { createdAt: 'desc' } },
            aiPromotionAssessments: { take: 1, orderBy: { createdAt: 'desc' } },
          },
        },
      },
      take: 20,
    });
  }

  public async getPromotionPipelineOverview(organizationId: string, departmentId?: string) {
    return prisma.aiPromotionAssessment.findMany({
      where: {
        organizationId,
        employee: departmentId ? { departmentId } : undefined,
      },
      orderBy: { overallScore: 'desc' },
      take: 25,
      include: {
        employee: {
          include: { user: true, designation: true, department: true },
        },
        targetDesignation: true,
      },
    });
  }

  public async getAttritionRiskOverview(organizationId: string, departmentId?: string) {
    return prisma.aiAttritionAssessment.findMany({
      where: {
        organizationId,
        employee: departmentId ? { departmentId } : undefined,
      },
      orderBy: { riskScore: 'desc' },
      take: 25,
      include: {
        employee: {
          include: { user: true, designation: true, department: true },
        },
        scores: true,
      },
    });
  }

  public async getSuccessionPipelineOverview(organizationId: string, departmentId?: string) {
    return prisma.aiSuccessionCandidate.findMany({
      where: {
        organizationId,
        employee: departmentId ? { departmentId } : undefined,
      },
      orderBy: { readinessScore: 'desc' },
      take: 25,
      include: {
        employee: {
          include: { user: true, designation: true, department: true },
        },
        targetDesignation: true,
      },
    });
  }

  // ==========================================
  // EXECUTIVE QUERY & CONVERSATION AUDIT
  // ==========================================

  public async saveExecutiveQuery(data: {
    organizationId: string;
    userId: string;
    intent: AiExecutiveIntent;
    query: string;
    executiveSummary: string;
    supportingData?: unknown;
    citations?: unknown;
    confidenceScore: number;
    executionTimeMs: number;
  }) {
    return prisma.aiExecutiveQuery.create({
      data: {
        organizationId: data.organizationId,
        userId: data.userId,
        intent: data.intent,
        query: data.query,
        executiveSummary: data.executiveSummary,
        supportingData: data.supportingData ? JSON.parse(JSON.stringify(data.supportingData)) : undefined,
        citations: data.citations ? JSON.parse(JSON.stringify(data.citations)) : undefined,
        confidenceScore: data.confidenceScore,
        executionTimeMs: data.executionTimeMs,
      },
    });
  }

  public async findExecutiveQueryById(organizationId: string, queryId: string) {
    return prisma.aiExecutiveQuery.findFirst({
      where: { id: queryId, organizationId },
    });
  }

  public async listExecutiveQueries(organizationId: string, userId?: string, limit = 20) {
    return prisma.aiExecutiveQuery.findMany({
      where: {
        organizationId,
        userId: userId ? userId : undefined,
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  // ==========================================
  // ORGANIZATION HEALTH PERSISTENCE
  // ==========================================

  public async saveOrganizationHealthSnapshot(data: {
    organizationId: string;
    healthScore: number;
    healthLevel: AiOrganizationHealthLevel;
    engagementIndex: number;
    sentimentIndex: number;
    learningIndex: number;
    leadershipIndex: number;
    departmentScores?: unknown;
    criticalObservations?: unknown;
    improvementPriorities?: unknown;
    confidenceScore: number;
  }) {
    return prisma.aiOrganizationHealthSnapshot.create({
      data: {
        organizationId: data.organizationId,
        healthScore: data.healthScore,
        healthLevel: data.healthLevel,
        engagementIndex: data.engagementIndex,
        sentimentIndex: data.sentimentIndex,
        learningIndex: data.learningIndex,
        leadershipIndex: data.leadershipIndex,
        departmentScores: data.departmentScores ? JSON.parse(JSON.stringify(data.departmentScores)) : undefined,
        criticalObservations: data.criticalObservations ? JSON.parse(JSON.stringify(data.criticalObservations)) : undefined,
        improvementPriorities: data.improvementPriorities ? JSON.parse(JSON.stringify(data.improvementPriorities)) : undefined,
        confidenceScore: data.confidenceScore,
      },
    });
  }

  public async findLatestOrganizationHealth(organizationId: string) {
    return prisma.aiOrganizationHealthSnapshot.findFirst({
      where: { organizationId },
      orderBy: { capturedAt: 'desc' },
    });
  }

  // ==========================================
  // WORKFORCE RISK ASSESSMENT PERSISTENCE
  // ==========================================

  public async saveWorkforceRiskAssessment(data: {
    organizationId: string;
    riskScore: number;
    riskTier: AiWorkforceRiskTier;
    attritionExposureScore: number;
    successionDeficitScore: number;
    skillVulnerabilityScore: number;
    burnoutSignalScore: number;
    highRiskDepartments?: unknown;
    mitigationRoadmap?: unknown;
    confidenceScore: number;
  }) {
    return prisma.aiWorkforceRiskAssessment.create({
      data: {
        organizationId: data.organizationId,
        riskScore: data.riskScore,
        riskTier: data.riskTier,
        attritionExposureScore: data.attritionExposureScore,
        successionDeficitScore: data.successionDeficitScore,
        skillVulnerabilityScore: data.skillVulnerabilityScore,
        burnoutSignalScore: data.burnoutSignalScore,
        highRiskDepartments: data.highRiskDepartments ? JSON.parse(JSON.stringify(data.highRiskDepartments)) : undefined,
        mitigationRoadmap: data.mitigationRoadmap ? JSON.parse(JSON.stringify(data.mitigationRoadmap)) : undefined,
        confidenceScore: data.confidenceScore,
      },
    });
  }

  public async findLatestWorkforceRisk(organizationId: string) {
    return prisma.aiWorkforceRiskAssessment.findFirst({
      where: { organizationId },
      orderBy: { assessedAt: 'desc' },
    });
  }

  // ==========================================
  // TALENT GAP ANALYSIS PERSISTENCE
  // ==========================================

  public async saveTalentGapAnalysis(data: {
    organizationId: string;
    departmentId?: string;
    gapScore: number;
    currentSkills?: unknown;
    requiredSkills?: unknown;
    missingSkills?: unknown;
    futureSkills?: unknown;
    hiringRecommendations?: unknown;
    learningRecommendations?: unknown;
    confidenceScore: number;
  }) {
    return prisma.aiTalentGapAnalysis.create({
      data: {
        organizationId: data.organizationId,
        departmentId: data.departmentId,
        gapScore: data.gapScore,
        currentSkills: data.currentSkills ? JSON.parse(JSON.stringify(data.currentSkills)) : undefined,
        requiredSkills: data.requiredSkills ? JSON.parse(JSON.stringify(data.requiredSkills)) : undefined,
        missingSkills: data.missingSkills ? JSON.parse(JSON.stringify(data.missingSkills)) : undefined,
        futureSkills: data.futureSkills ? JSON.parse(JSON.stringify(data.futureSkills)) : undefined,
        hiringRecommendations: data.hiringRecommendations ? JSON.parse(JSON.stringify(data.hiringRecommendations)) : undefined,
        learningRecommendations: data.learningRecommendations ? JSON.parse(JSON.stringify(data.learningRecommendations)) : undefined,
        confidenceScore: data.confidenceScore,
      },
      include: { department: true },
    });
  }

  // ==========================================
  // STRATEGIC RECOMMENDATION PERSISTENCE
  // ==========================================

  public async saveStrategicRecommendation(data: {
    organizationId: string;
    domain: AiStrategicDomain;
    title: string;
    rationale: string;
    strategicInitiatives?: unknown;
    estimatedRoi?: string;
    implementationHorizon?: string;
    resourceRequirements?: unknown;
    confidenceScore: number;
  }) {
    return prisma.aiStrategicRecommendation.create({
      data: {
        organizationId: data.organizationId,
        domain: data.domain,
        title: data.title,
        rationale: data.rationale,
        strategicInitiatives: data.strategicInitiatives ? JSON.parse(JSON.stringify(data.strategicInitiatives)) : undefined,
        estimatedRoi: data.estimatedRoi,
        implementationHorizon: data.implementationHorizon ?? 'MEDIUM_TERM',
        resourceRequirements: data.resourceRequirements ? JSON.parse(JSON.stringify(data.resourceRequirements)) : undefined,
        confidenceScore: data.confidenceScore,
      },
    });
  }

  public async listStrategicRecommendations(organizationId: string, domain?: AiStrategicDomain, limit = 10) {
    return prisma.aiStrategicRecommendation.findMany({
      where: {
        organizationId,
        domain: domain ? domain : undefined,
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  // ==========================================
  // AUDIT & PROMPT EXECUTION LOGGING
  // ==========================================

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
}
