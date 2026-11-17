export interface CourseCandidate {
  id: string;
  title: string;
  level: string;
  isMandatory: boolean;
  complianceType: string;
  categorySlug?: string;
  skillsTaught?: string[];
  enrollmentCount?: number;
}

export interface LearningPathCandidate {
  id: string;
  title: string;
  targetRole?: string;
  level: string;
}

export interface RecommendationContext {
  employeeId: string;
  currentRole?: string;
  targetRole?: string;
  departmentSlug?: string;
  activeSkillGaps: string[];
  completedCourseIds: string[];
  mandatoryDueCourseIds: string[];
}

export interface ScoredRecommendation {
  courseId?: string;
  learningPathId?: string;
  title: string;
  reason: 'SKILL_GAP' | 'CAREER_PATH' | 'COMPLIANCE' | 'PEER_TREND' | 'LEADERSHIP_PIPELINE';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  score: number; // 0.0 - 1.0
  explanation: string;
}

export class LearningRecommendationEngine {
  /**
   * Generates prioritized course and learning path recommendations for an employee.
   */
  public generateRecommendations(
    context: RecommendationContext,
    availableCourses: CourseCandidate[],
    availablePaths: LearningPathCandidate[] = []
  ): ScoredRecommendation[] {
    const completedSet = new Set(context.completedCourseIds);
    const mandatoryDueSet = new Set(context.mandatoryDueCourseIds);
    const skillGapSet = new Set(context.activeSkillGaps.map((s) => s.toLowerCase().trim()));
    const recommendations: ScoredRecommendation[] = [];

    // 1. Evaluate Courses
    for (const course of availableCourses) {
      if (completedSet.has(course.id)) {
        continue;
      }

      let score = 0.1;
      let reason: 'SKILL_GAP' | 'CAREER_PATH' | 'COMPLIANCE' | 'PEER_TREND' | 'LEADERSHIP_PIPELINE' = 'PEER_TREND';
      let priority: 'LOW' | 'MEDIUM' | 'HIGH' = 'LOW';
      let explanation = 'Popular course aligned with organizational learning objectives.';

      // Check Compliance Priority
      if (mandatoryDueSet.has(course.id) || (course.isMandatory && course.complianceType !== 'NONE')) {
        score = 0.98;
        reason = 'COMPLIANCE';
        priority = 'HIGH';
        explanation = `Mandatory regulatory compliance training: ${course.title}. Immediate completion required.`;
      } else {
        // Check Skill Gap Alignment
        const matchingGapSkills = (course.skillsTaught ?? []).filter((s) =>
          skillGapSet.has(s.toLowerCase().trim())
        );

        if (matchingGapSkills.length > 0) {
          score = Math.min(0.95, 0.65 + matchingGapSkills.length * 0.1);
          reason = 'SKILL_GAP';
          priority = score >= 0.85 ? 'HIGH' : 'MEDIUM';
          explanation = `Directly bridges identified skill gap(s): ${matchingGapSkills.join(', ')}.`;
        } else if (context.targetRole && course.categorySlug === 'leadership-management') {
          score = 0.78;
          reason = 'LEADERSHIP_PIPELINE';
          priority = 'MEDIUM';
          explanation = `Leadership competency development for succession towards ${context.targetRole}.`;
        } else if (course.enrollmentCount && course.enrollmentCount > 20) {
          score = 0.6;
          reason = 'PEER_TREND';
          priority = 'LOW';
          explanation = 'High completion velocity and satisfaction across department peers.';
        }
      }

      recommendations.push({
        courseId: course.id,
        title: course.title,
        reason,
        priority,
        score: Number(score.toFixed(2)),
        explanation,
      });
    }

    // 2. Evaluate Learning Paths
    for (const path of availablePaths) {
      if (context.targetRole && path.targetRole && path.targetRole.toLowerCase() === context.targetRole.toLowerCase()) {
        recommendations.push({
          learningPathId: path.id,
          title: path.title,
          reason: 'CAREER_PATH',
          priority: 'HIGH',
          score: 0.92,
          explanation: `Official comprehensive path tailored for promotion to ${context.targetRole}.`,
        });
      }
    }

    // Sort descending by score
    return recommendations.sort((a, b) => b.score - a.score);
  }
}

export const learningRecommendationEngine = new LearningRecommendationEngine();
