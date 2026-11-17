import { SkillLevel } from '@prisma/client';
import { prisma } from '../../config/database';
import { AppError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import {
  learningRecommendationEngine,
  ScoredRecommendation,
} from '../learning-engines/learning-recommendation.engine';
import { promotionReadinessEngine, PromotionReadinessScoreResult } from '../learning-engines/promotion-readiness.engine';
import { skillGapEngine, SkillGapAnalysisResult } from '../learning-engines/skill-gap.engine';
import { skillsIntelligenceRepository } from './skills-intelligence.repository';
import { EvaluateSkillGapDto } from './skills-intelligence.types';

export class SkillsIntelligenceService {
  public async evaluateSkillGap(
    organizationId: string,
    data: EvaluateSkillGapDto,
    actorUserId: string
  ): Promise<SkillGapAnalysisResult> {
    const employee = await prisma.employee.findUnique({
      where: { id: data.employeeId },
      include: { skills: true },
    });

    if (!employee || employee.organizationId !== organizationId) {
      throw AppError.notFound(ErrorCode.EMPLOYEE_NOT_FOUND, 'Employee not found');
    }

    const employeeSkills = employee.skills.map((s) => ({
      skillName: s.skillName,
      currentLevel: (s.skillLevel as unknown as SkillLevel) || 'BEGINNER',
    }));

    const result = skillGapEngine.evaluateGap(employeeSkills, data.benchmarks);

    const itemsData = result.items.map((i) => ({
      skillName: i.skillName,
      currentLevel: i.currentLevel,
      targetLevel: i.targetLevel,
      gapNumeric: i.gapNumeric,
      priority: i.priority,
      recommendedCourseId: i.recommendedCourseId,
    }));

    await skillsIntelligenceRepository.saveSkillGapProfile(
      organizationId,
      data.employeeId,
      data.designationId || employee.designationId || undefined,
      result.overallGapScore,
      result.criticalGapsCount,
      result.readinessLevel,
      itemsData
    );

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'SKILL_GAP_EVALUATED',
      resource: 'SkillGapProfile',
      resourceId: data.employeeId,
      newValue: { overallGapScore: result.overallGapScore, readinessLevel: result.readinessLevel },
    });

    return result;
  }

  public async getSkillGapProfile(organizationId: string, employeeId: string): Promise<Record<string, unknown>> {
    const profile = await skillsIntelligenceRepository.findSkillGapProfile(organizationId, employeeId);
    if (!profile) {
      throw AppError.notFound(ErrorCode.SKILL_GAP_PROFILE_NOT_FOUND, 'Skill gap profile not found for this employee');
    }
    return profile;
  }

  public async getRecommendations(organizationId: string, employeeId: string): Promise<ScoredRecommendation[]> {
    const employee = await prisma.employee.findUnique({
      where: { id: employeeId },
      include: {
        designation: true,
        department: true,
      },
    });

    if (!employee || employee.organizationId !== organizationId) {
      throw AppError.notFound(ErrorCode.EMPLOYEE_NOT_FOUND, 'Employee not found');
    }

    // Pull active skill gap profile
    const gapProfile = (await skillsIntelligenceRepository.findSkillGapProfile(organizationId, employeeId)) as {
      overallGapScore?: number;
      items?: { gapNumeric?: number; skillName: string }[];
    } | null;
    const activeSkillGaps = (gapProfile?.items ?? [])
      .filter((item) => (item.gapNumeric ?? 0) > 0)
      .map((item) => item.skillName);

    // Pull completed enrollments
    const enrollments = await prisma.courseEnrollment.findMany({
      where: { employeeId, organizationId },
    });
    const completedCourseIds = enrollments
      .filter((e) => e.status === 'COMPLETED')
      .map((e) => e.courseId);

    // Pull mandatory due courses
    const mandatoryCourses = await prisma.course.findMany({
      where: { organizationId, isMandatory: true, status: 'PUBLISHED' },
    });
    const mandatoryDueCourseIds = mandatoryCourses
      .filter((c) => !completedCourseIds.includes(c.id))
      .map((c) => c.id);

    // Pull available published courses and learning paths
    const availableCourses = await prisma.course.findMany({
      where: { organizationId, status: 'PUBLISHED' },
      include: { category: true, _count: { select: { enrollments: true } } },
    });

    const candidateCourses = availableCourses.map((c) => ({
      id: c.id,
      title: c.title,
      level: c.level,
      isMandatory: c.isMandatory,
      complianceType: c.complianceType,
      categorySlug: c.category?.slug,
      skillsTaught: [c.title], // default skill association
      enrollmentCount: c._count.enrollments,
    }));

    const availablePaths = await prisma.learningPath.findMany({
      where: { organizationId, status: 'PUBLISHED' },
    });

    const candidatePaths = availablePaths.map((p) => ({
      id: p.id,
      title: p.title,
      targetRole: p.targetRole ?? undefined,
      level: p.level,
    }));

    const recommendations = learningRecommendationEngine.generateRecommendations(
      {
        employeeId,
        currentRole: employee.designation?.title,
        targetRole: employee.designation?.title,
        departmentSlug: employee.department?.name,
        activeSkillGaps,
        completedCourseIds,
        mandatoryDueCourseIds,
      },
      candidateCourses,
      candidatePaths
    );

    // Save recommendations
    await skillsIntelligenceRepository.saveRecommendations(
      organizationId,
      employeeId,
      recommendations.map((r) => ({
        courseId: r.courseId,
        learningPathId: r.learningPathId,
        reason: r.reason,
        priority: r.priority,
        score: r.score,
      }))
    );

    return recommendations;
  }

  public async evaluatePromotionReadiness(
    organizationId: string,
    employeeId: string
  ): Promise<PromotionReadinessScoreResult> {
    const employee = await prisma.employee.findUnique({
      where: { id: employeeId },
      include: {
        reviewsReceived: true,
      },
    });

    if (!employee || employee.organizationId !== organizationId) {
      throw AppError.notFound(ErrorCode.EMPLOYEE_NOT_FOUND, 'Employee not found');
    }

    const [completedCoursesCount, activeCertificationsCount, gapProfile] = await Promise.all([
      prisma.courseEnrollment.count({
        where: { employeeId, status: 'COMPLETED' },
      }),
      prisma.employeeCertification.count({
        where: { employeeId, status: 'ACTIVE', verificationStatus: 'VERIFIED' },
      }),
      skillsIntelligenceRepository.findSkillGapProfile(organizationId, employeeId),
    ]);

    // Average performance rating
    let avgRating = 3.5;
    if (employee.reviewsReceived && employee.reviewsReceived.length > 0) {
      const sum = employee.reviewsReceived.reduce((acc, r) => acc + (r.overallRating ?? 3.5), 0);
      avgRating = Number((sum / employee.reviewsReceived.length).toFixed(1));
    }

    // Tenure months
    const tenureMonths = Math.max(
      1,
      Math.floor((Date.now() - new Date(employee.joiningDate).getTime()) / (1000 * 60 * 60 * 24 * 30))
    );

    const typedGapProfile = gapProfile as { overallGapScore?: number } | null;
    const overallGapScore = typedGapProfile?.overallGapScore ?? 35.0;

    return promotionReadinessEngine.evaluateReadiness({
      coursesCompletedCount: completedCoursesCount,
      coursesRequiredCount: 4, // baseline benchmark
      certificationsActiveCount: activeCertificationsCount,
      certificationsRequiredCount: 2, // baseline benchmark
      overallSkillGapScore: overallGapScore,
      averagePerformanceRating: avgRating,
      tenureMonths,
    });
  }
}

export const skillsIntelligenceService = new SkillsIntelligenceService();
