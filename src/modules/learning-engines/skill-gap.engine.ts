export type SkillProficiencyLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT';

export interface EmployeeSkillInput {
  skillName: string;
  currentLevel: SkillProficiencyLevel;
}

export interface BenchmarkSkillRequirement {
  skillName: string;
  requiredLevel: SkillProficiencyLevel;
  isCritical?: boolean;
  recommendedCourseId?: string;
}

export interface SkillGapEvaluationItem {
  skillName: string;
  currentLevel: SkillProficiencyLevel;
  targetLevel: SkillProficiencyLevel;
  currentNumeric: number;
  targetNumeric: number;
  gapNumeric: number;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  isCritical: boolean;
  recommendedCourseId?: string;
}

export interface SkillGapAnalysisResult {
  overallGapScore: number; // 0 - 100 scale (0 = no gap, 100 = maximum gap)
  proficiencyScore: number; // 0 - 100 scale (100 - overallGapScore)
  criticalGapsCount: number;
  totalSkillsEvaluated: number;
  matchingSkillsCount: number;
  readinessLevel: 'READY_NOW' | 'READY_IN_1_YEAR' | 'DEVELOPING' | 'NOT_READY';
  items: SkillGapEvaluationItem[];
}

export class SkillGapEngine {
  private static readonly LEVEL_MAP: Record<SkillProficiencyLevel, number> = {
    BEGINNER: 1,
    INTERMEDIATE: 2,
    ADVANCED: 3,
    EXPERT: 4,
  };

  /**
   * Evaluates employee skills against target designation benchmarks.
   */
  public evaluateGap(
    employeeSkills: EmployeeSkillInput[],
    benchmarks: BenchmarkSkillRequirement[]
  ): SkillGapAnalysisResult {
    if (benchmarks.length === 0) {
      return {
        overallGapScore: 0,
        proficiencyScore: 100,
        criticalGapsCount: 0,
        totalSkillsEvaluated: 0,
        matchingSkillsCount: 0,
        readinessLevel: 'READY_NOW',
        items: [],
      };
    }

    const employeeSkillMap = new Map<string, SkillProficiencyLevel>(
      employeeSkills.map((s) => [s.skillName.toLowerCase().trim(), s.currentLevel])
    );

    let totalWeightedGap = 0;
    let totalMaxPossibleGap = 0;
    let criticalGapsCount = 0;
    let matchingSkillsCount = 0;

    const items: SkillGapEvaluationItem[] = benchmarks.map((req) => {
      const normalizedReqName = req.skillName.toLowerCase().trim();
      const currentLevel: SkillProficiencyLevel = employeeSkillMap.get(normalizedReqName) ?? 'BEGINNER';
      const currentNumeric = SkillGapEngine.LEVEL_MAP[currentLevel];
      const targetNumeric = SkillGapEngine.LEVEL_MAP[req.requiredLevel];
      const gapNumeric = Math.max(0, targetNumeric - currentNumeric);
      const isCritical = req.isCritical ?? false;
      const weight = isCritical ? 2.0 : 1.0;

      totalWeightedGap += gapNumeric * weight;
      totalMaxPossibleGap += 3 * weight; // max gap is 4 - 1 = 3

      if (gapNumeric === 0) {
        matchingSkillsCount++;
      } else if (isCritical) {
        criticalGapsCount++;
      }

      let priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';
      if (gapNumeric > 0) {
        if (isCritical && gapNumeric >= 2) {
          priority = 'CRITICAL';
        } else if (isCritical || gapNumeric >= 2) {
          priority = 'HIGH';
        } else {
          priority = 'MEDIUM';
        }
      }

      return {
        skillName: req.skillName,
        currentLevel,
        targetLevel: req.requiredLevel,
        currentNumeric,
        targetNumeric,
        gapNumeric,
        priority,
        isCritical,
        recommendedCourseId: req.recommendedCourseId,
      };
    });

    const overallGapScore =
      totalMaxPossibleGap > 0
        ? Number(((totalWeightedGap / totalMaxPossibleGap) * 100).toFixed(2))
        : 0;

    const proficiencyScore = Number((100 - overallGapScore).toFixed(2));

    let readinessLevel: 'READY_NOW' | 'READY_IN_1_YEAR' | 'DEVELOPING' | 'NOT_READY';
    if (overallGapScore <= 10 && criticalGapsCount === 0) {
      readinessLevel = 'READY_NOW';
    } else if (overallGapScore <= 30 && criticalGapsCount <= 1) {
      readinessLevel = 'READY_IN_1_YEAR';
    } else if (overallGapScore <= 60) {
      readinessLevel = 'DEVELOPING';
    } else {
      readinessLevel = 'NOT_READY';
    }

    return {
      overallGapScore,
      proficiencyScore,
      criticalGapsCount,
      totalSkillsEvaluated: benchmarks.length,
      matchingSkillsCount,
      readinessLevel,
      items,
    };
  }
}

export const skillGapEngine = new SkillGapEngine();
