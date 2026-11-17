import { prisma } from '../../../config/database';
import {
  AiFlightRiskLevel,
  AiAttritionScoringCategory,
  AiRetentionInterventionType,
  AiRetentionInterventionStatus,
} from './attrition-intelligence.types';

export class AttritionIntelligenceRepository {
  // ==========================================
  // EMPLOYEE MULTI-MODULE ENTERPRISE DOSSIER
  // ==========================================

  public async getEmployeeEnterpriseDossier(organizationId: string, employeeId: string) {
    return prisma.employee.findFirst({
      where: {
        organizationId,
        OR: [{ id: employeeId }, { employeeCode: employeeId }],
      },
      include: {
        user: true,
        department: true,
        designation: true,
        skills: true,
        goals: { take: 10, orderBy: { createdAt: 'desc' } },
        courseEnrollments: {
          take: 10,
          orderBy: { createdAt: 'desc' },
          include: { course: true },
        },
        employeeCertifications: { take: 10, orderBy: { createdAt: 'desc' } },
        leaveRequests: { take: 10, orderBy: { createdAt: 'desc' } },
        aiPromotionAssessments: { take: 5, orderBy: { createdAt: 'desc' } },
        aiFlightRiskHistories: { take: 5, orderBy: { recordedAt: 'desc' } },
        aiRetentionInterventions: { take: 5, orderBy: { createdAt: 'desc' } },
      },
    });
  }

  public async getDepartment(organizationId: string, departmentId: string) {
    return prisma.department.findFirst({
      where: {
        organizationId,
        OR: [{ id: departmentId }, { name: departmentId }],
      },
    });
  }

  public async getDepartmentEmployees(organizationId: string, departmentId?: string) {
    return prisma.employee.findMany({
      where: {
        organizationId,
        status: 'ACTIVE',
        departmentId: departmentId ? departmentId : undefined,
      },
      include: {
        user: true,
        designation: true,
        department: true,
        aiAttritionAssessments: { take: 1, orderBy: { createdAt: 'desc' } },
        goals: { take: 5 },
        leaveRequests: { take: 5 },
        aiRetentionInterventions: true,
      },
      take: 50,
    });
  }

  // ==========================================
  // ATTRITION ASSESSMENT PERSISTENCE
  // ==========================================

  public async saveAttritionAssessment(data: {
    organizationId: string;
    employeeId: string;
    riskScore: number;
    riskLevel: AiFlightRiskLevel;
    supportingEvidence: string;
    positiveIndicators?: unknown;
    negativeIndicators?: unknown;
    recommendedActions?: unknown;
    confidenceScore: number;
    scores: Array<{
      category: AiAttritionScoringCategory;
      score: number;
      weight: number;
      weightedScore: number;
      rationale: string;
      metricEvidence?: unknown;
    }>;
  }) {
    return prisma.aiAttritionAssessment.create({
      data: {
        organizationId: data.organizationId,
        employeeId: data.employeeId,
        riskScore: data.riskScore,
        riskLevel: data.riskLevel,
        supportingEvidence: data.supportingEvidence,
        positiveIndicators: data.positiveIndicators ? JSON.parse(JSON.stringify(data.positiveIndicators)) : undefined,
        negativeIndicators: data.negativeIndicators ? JSON.parse(JSON.stringify(data.negativeIndicators)) : undefined,
        recommendedActions: data.recommendedActions ? JSON.parse(JSON.stringify(data.recommendedActions)) : undefined,
        confidenceScore: data.confidenceScore,
        scores: {
          create: data.scores.map((s) => ({
            category: s.category,
            score: s.score,
            weight: s.weight,
            weightedScore: s.weightedScore,
            rationale: s.rationale,
            metricEvidence: s.metricEvidence ? JSON.parse(JSON.stringify(s.metricEvidence)) : undefined,
          })),
        },
      },
      include: {
        scores: true,
        employee: { include: { user: true, designation: true, department: true } },
      },
    });
  }

  public async findLatestAttritionAssessment(organizationId: string, employeeId: string) {
    return prisma.aiAttritionAssessment.findFirst({
      where: { organizationId, employeeId },
      orderBy: { createdAt: 'desc' },
      include: {
        scores: true,
        employee: { include: { user: true, designation: true, department: true } },
      },
    });
  }

  public async findAttritionAssessmentById(organizationId: string, assessmentId: string) {
    return prisma.aiAttritionAssessment.findFirst({
      where: { id: assessmentId, organizationId },
      include: {
        scores: true,
        employee: { include: { user: true, designation: true, department: true } },
      },
    });
  }

  public async listAttritionAssessments(organizationId: string, employeeId?: string, limit = 20) {
    return prisma.aiAttritionAssessment.findMany({
      where: {
        organizationId,
        employeeId: employeeId ? employeeId : undefined,
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: {
        scores: true,
        employee: { include: { user: true, designation: true, department: true } },
      },
    });
  }

  // ==========================================
  // RETENTION RECOMMENDATIONS PERSISTENCE
  // ==========================================

  public async saveRetentionRecommendations(
    recommendations: Array<{
      organizationId: string;
      assessmentId?: string;
      employeeId: string;
      category: string;
      title: string;
      description: string;
      urgency: string;
      actionItems?: unknown;
      expectedImpact?: string;
    }>
  ) {
    const created = [];
    for (const rec of recommendations) {
      const record = await prisma.aiRetentionRecommendation.create({
        data: {
          organizationId: rec.organizationId,
          assessmentId: rec.assessmentId,
          employeeId: rec.employeeId,
          category: rec.category,
          title: rec.title,
          description: rec.description,
          urgency: rec.urgency,
          actionItems: rec.actionItems ? JSON.parse(JSON.stringify(rec.actionItems)) : undefined,
          expectedImpact: rec.expectedImpact,
        },
      });
      created.push(record);
    }
    return created;
  }

  // ==========================================
  // FLIGHT RISK HISTORY PERSISTENCE
  // ==========================================

  public async saveFlightRiskHistory(data: {
    organizationId: string;
    employeeId: string;
    riskScore: number;
    riskLevel: AiFlightRiskLevel;
    primaryRiskFactor: string;
    triggerEvent?: string;
  }) {
    return prisma.aiFlightRiskHistory.create({
      data: {
        organizationId: data.organizationId,
        employeeId: data.employeeId,
        riskScore: data.riskScore,
        riskLevel: data.riskLevel,
        primaryRiskFactor: data.primaryRiskFactor,
        triggerEvent: data.triggerEvent,
      },
    });
  }

  // ==========================================
  // RETENTION INTERVENTIONS PERSISTENCE
  // ==========================================

  public async createRetentionIntervention(data: {
    organizationId: string;
    assessmentId?: string;
    employeeId: string;
    interventionType: AiRetentionInterventionType;
    status?: AiRetentionInterventionStatus;
    ownerId?: string;
    details: string;
    dueDate?: Date;
  }) {
    return prisma.aiRetentionIntervention.create({
      data: {
        organizationId: data.organizationId,
        assessmentId: data.assessmentId,
        employeeId: data.employeeId,
        interventionType: data.interventionType,
        status: data.status ?? AiRetentionInterventionStatus.PLANNED,
        ownerId: data.ownerId,
        details: data.details,
        dueDate: data.dueDate,
      },
    });
  }

  public async getDepartmentInterventions(organizationId: string, departmentId?: string) {
    return prisma.aiRetentionIntervention.findMany({
      where: {
        organizationId,
        employee: departmentId ? { departmentId } : undefined,
      },
    });
  }

  // ==========================================
  // PROMPT LOGGING & AUDIT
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
