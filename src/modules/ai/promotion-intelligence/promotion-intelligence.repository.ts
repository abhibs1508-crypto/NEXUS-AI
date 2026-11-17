import { prisma } from '../../../config/database';
import {
  AiPromotionReadiness,
  AiLeadershipReadiness,
} from './promotion-intelligence.types';

export class PromotionIntelligenceRepository {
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
          include: { course: { include: { category: true } } },
        },
        employeeCertifications: { take: 10, orderBy: { createdAt: 'desc' } },
        leadershipProfile: true,
        leadershipProgramParticipants: { include: { program: true } },
      },
    });
  }

  public async getDesignation(organizationId: string, designationId: string) {
    return prisma.designation.findFirst({
      where: {
        organizationId,
        OR: [{ id: designationId }, { title: designationId }],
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

  public async getPotentialSuccessorEmployees(
    organizationId: string,
    currentDesignationLevel: number,
    departmentId?: string
  ) {
    return prisma.employee.findMany({
      where: {
        organizationId,
        status: 'ACTIVE',
        departmentId: departmentId ? departmentId : undefined,
        designation: {
          level: { gte: Math.max(1, currentDesignationLevel - 2), lte: currentDesignationLevel },
        },
      },
      include: {
        user: true,
        designation: true,
        department: true,
        skills: true,
        employeeCertifications: true,
        leadershipProfile: true,
      },
      take: 10,
    });
  }

  // ==========================================
  // PROMOTION ASSESSMENT PERSISTENCE
  // ==========================================

  public async savePromotionAssessment(data: {
    organizationId: string;
    employeeId: string;
    targetDesignationId?: string;
    overallScore: number;
    readiness: AiPromotionReadiness;
    supportingEvidence: string;
    positiveFactors?: unknown;
    gapAreas?: unknown;
    recommendedActions?: unknown;
    confidenceScore: number;
    scores: Array<{
      category: string;
      score: number;
      weight: number;
      weightedScore: number;
      rationale: string;
      metricEvidence?: unknown;
    }>;
  }) {
    return prisma.aiPromotionAssessment.create({
      data: {
        organizationId: data.organizationId,
        employeeId: data.employeeId,
        targetDesignationId: data.targetDesignationId,
        overallScore: data.overallScore,
        readiness: data.readiness,
        supportingEvidence: data.supportingEvidence,
        positiveFactors: data.positiveFactors ? JSON.parse(JSON.stringify(data.positiveFactors)) : undefined,
        gapAreas: data.gapAreas ? JSON.parse(JSON.stringify(data.gapAreas)) : undefined,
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
        targetDesignation: true,
      },
    });
  }

  public async findLatestPromotionAssessment(organizationId: string, employeeId: string) {
    return prisma.aiPromotionAssessment.findFirst({
      where: { organizationId, employeeId },
      orderBy: { createdAt: 'desc' },
      include: {
        scores: true,
        targetDesignation: true,
        employee: { include: { user: true, designation: true } },
      },
    });
  }

  public async findPromotionAssessmentById(organizationId: string, assessmentId: string) {
    return prisma.aiPromotionAssessment.findFirst({
      where: { id: assessmentId, organizationId },
      include: {
        scores: true,
        targetDesignation: true,
        employee: { include: { user: true, designation: true } },
      },
    });
  }

  public async listPromotionAssessments(organizationId: string, employeeId?: string, limit = 20) {
    return prisma.aiPromotionAssessment.findMany({
      where: {
        organizationId,
        employeeId: employeeId ? employeeId : undefined,
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: {
        scores: true,
        targetDesignation: true,
        employee: { include: { user: true, designation: true } },
      },
    });
  }

  // ==========================================
  // CAREER PATH PERSISTENCE
  // ==========================================

  public async saveCareerPathRecommendation(data: {
    organizationId: string;
    employeeId: string;
    currentPosition: string;
    targetPosition: string;
    targetDepartmentId?: string;
    skillRequirements?: unknown;
    missingSkills?: unknown;
    requiredCertifications?: unknown;
    recommendedCourses?: unknown;
    projectRecommendations?: unknown;
    timelineMonths?: number;
    rationale: string;
    confidenceScore: number;
  }) {
    return prisma.aiCareerPathRecommendation.create({
      data: {
        organizationId: data.organizationId,
        employeeId: data.employeeId,
        currentPosition: data.currentPosition,
        targetPosition: data.targetPosition,
        targetDepartmentId: data.targetDepartmentId,
        skillRequirements: data.skillRequirements ? JSON.parse(JSON.stringify(data.skillRequirements)) : undefined,
        missingSkills: data.missingSkills ? JSON.parse(JSON.stringify(data.missingSkills)) : undefined,
        requiredCertifications: data.requiredCertifications
          ? JSON.parse(JSON.stringify(data.requiredCertifications))
          : undefined,
        recommendedCourses: data.recommendedCourses
          ? JSON.parse(JSON.stringify(data.recommendedCourses))
          : undefined,
        projectRecommendations: data.projectRecommendations
          ? JSON.parse(JSON.stringify(data.projectRecommendations))
          : undefined,
        timelineMonths: data.timelineMonths ?? 12,
        rationale: data.rationale,
        confidenceScore: data.confidenceScore,
      },
    });
  }

  // ==========================================
  // INTERNAL MOBILITY PERSISTENCE
  // ==========================================

  public async saveInternalMobilityRecommendation(data: {
    organizationId: string;
    employeeId: string;
    mobilityType: string;
    targetDepartmentId?: string;
    targetDesignationId?: string;
    skillMatchPercentage: number;
    performanceRating: number;
    careerAspirationsMatch: string;
    learningHistorySummary: string;
    reasoning: string;
    confidenceScore: number;
  }) {
    return prisma.aiInternalMobilityRecommendation.create({
      data: {
        organizationId: data.organizationId,
        employeeId: data.employeeId,
        mobilityType: data.mobilityType,
        targetDepartmentId: data.targetDepartmentId,
        targetDesignationId: data.targetDesignationId,
        skillMatchPercentage: data.skillMatchPercentage,
        performanceRating: data.performanceRating,
        careerAspirationsMatch: data.careerAspirationsMatch,
        learningHistorySummary: data.learningHistorySummary,
        reasoning: data.reasoning,
        confidenceScore: data.confidenceScore,
      },
    });
  }

  // ==========================================
  // SUCCESSION PLANNING PERSISTENCE
  // ==========================================

  public async saveSuccessionCandidate(data: {
    organizationId: string;
    employeeId: string;
    targetDesignationId: string;
    readinessScore: number;
    replacementReadiness: string;
    benchStrength: string;
    leadershipCoverageScore: number;
    riskAreas?: unknown;
    mitigationPlan: string;
    confidenceScore: number;
  }) {
    return prisma.aiSuccessionCandidate.create({
      data: {
        organizationId: data.organizationId,
        employeeId: data.employeeId,
        targetDesignationId: data.targetDesignationId,
        readinessScore: data.readinessScore,
        replacementReadiness: data.replacementReadiness,
        benchStrength: data.benchStrength,
        leadershipCoverageScore: data.leadershipCoverageScore,
        riskAreas: data.riskAreas ? JSON.parse(JSON.stringify(data.riskAreas)) : undefined,
        mitigationPlan: data.mitigationPlan,
        confidenceScore: data.confidenceScore,
      },
    });
  }

  public async findSuccessionCandidates(organizationId: string, targetDesignationId: string) {
    return prisma.aiSuccessionCandidate.findMany({
      where: { organizationId, targetDesignationId },
      orderBy: { readinessScore: 'desc' },
      include: {
        employee: { include: { user: true, designation: true } },
      },
    });
  }

  // ==========================================
  // LEADERSHIP READINESS PERSISTENCE
  // ==========================================

  public async saveLeadershipReadinessAssessment(data: {
    organizationId: string;
    employeeId: string;
    readiness: AiLeadershipReadiness;
    overallScore: number;
    programParticipationScore: number;
    performanceConsistencyScore: number;
    recognitionPatternsScore: number;
    communityContributionsScore: number;
    mentoringActivityScore: number;
    decisionMakingScore: number;
    supportingEvidence: string;
    leadershipStrengths?: unknown;
    developmentNeeds?: unknown;
    confidenceScore: number;
  }) {
    return prisma.aiLeadershipReadinessAssessment.create({
      data: {
        organizationId: data.organizationId,
        employeeId: data.employeeId,
        readiness: data.readiness,
        overallScore: data.overallScore,
        programParticipationScore: data.programParticipationScore,
        performanceConsistencyScore: data.performanceConsistencyScore,
        recognitionPatternsScore: data.recognitionPatternsScore,
        communityContributionsScore: data.communityContributionsScore,
        mentoringActivityScore: data.mentoringActivityScore,
        decisionMakingScore: data.decisionMakingScore,
        supportingEvidence: data.supportingEvidence,
        leadershipStrengths: data.leadershipStrengths
          ? JSON.parse(JSON.stringify(data.leadershipStrengths))
          : undefined,
        developmentNeeds: data.developmentNeeds
          ? JSON.parse(JSON.stringify(data.developmentNeeds))
          : undefined,
        confidenceScore: data.confidenceScore,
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
