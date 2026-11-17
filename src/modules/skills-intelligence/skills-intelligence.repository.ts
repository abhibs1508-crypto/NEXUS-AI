import { SkillGapProfile } from '@prisma/client';
import { prisma } from '../../config/database';

export class SkillsIntelligenceRepository {
  public async saveSkillGapProfile(
    organizationId: string,
    employeeId: string,
    designationId: string | undefined,
    overallGapScore: number,
    criticalGapsCount: number,
    readinessLevel: 'READY_NOW' | 'READY_IN_1_YEAR' | 'DEVELOPING' | 'NOT_READY',
    itemsData: {
      skillName: string;
      currentLevel: string;
      targetLevel: string;
      gapNumeric: number;
      priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
      recommendedCourseId?: string;
    }[]
  ): Promise<SkillGapProfile> {
    return prisma.$transaction(async (tx) => {
      // Remove previous profile items if exist
      const existing = await tx.skillGapProfile.findFirst({
        where: { organizationId, employeeId },
      });

      if (existing) {
        await tx.skillGapItem.deleteMany({
          where: { profileId: existing.id },
        });

        return tx.skillGapProfile.update({
          where: { id: existing.id },
          data: {
            designationId,
            overallGapScore,
            criticalGapsCount,
            readinessLevel,
            assessedAt: new Date(),
            items: {
              create: itemsData,
            },
          },
          include: {
            items: true,
          },
        });
      }

      return tx.skillGapProfile.create({
        data: {
          organizationId,
          employeeId,
          designationId,
          overallGapScore,
          criticalGapsCount,
          readinessLevel,
          items: {
            create: itemsData,
          },
        },
        include: {
          items: true,
        },
      });
    });
  }

  public async findSkillGapProfile(
    organizationId: string,
    employeeId: string
  ): Promise<Record<string, unknown> | null> {
    return prisma.skillGapProfile.findFirst({
      where: { organizationId, employeeId },
      include: {
        items: true,
        employee: {
          include: {
            user: true,
            designation: true,
            skills: true,
          },
        },
      },
      orderBy: { assessedAt: 'desc' },
    });
  }

  public async saveRecommendations(
    organizationId: string,
    employeeId: string,
    recommendations: {
      courseId?: string;
      learningPathId?: string;
      reason: 'SKILL_GAP' | 'CAREER_PATH' | 'COMPLIANCE' | 'PEER_TREND' | 'LEADERSHIP_PIPELINE';
      priority: 'LOW' | 'MEDIUM' | 'HIGH';
      score: number;
    }[]
  ): Promise<void> {
    await prisma.$transaction(async (tx) => {
      await tx.learningRecommendation.deleteMany({
        where: { organizationId, employeeId, status: 'PENDING' },
      });

      if (recommendations.length > 0) {
        await tx.learningRecommendation.createMany({
          data: recommendations.map((r) => ({
            organizationId,
            employeeId,
            courseId: r.courseId,
            learningPathId: r.learningPathId,
            reason: r.reason,
            priority: r.priority,
            score: r.score,
            status: 'PENDING',
          })),
        });
      }
    });
  }
}

export const skillsIntelligenceRepository = new SkillsIntelligenceRepository();
