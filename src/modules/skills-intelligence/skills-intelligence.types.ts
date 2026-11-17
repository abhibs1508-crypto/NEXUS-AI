import { SkillProficiencyLevel } from '../learning-engines/skill-gap.engine';

export interface EvaluateSkillGapDto {
  employeeId: string;
  designationId?: string;
  benchmarks: {
    skillName: string;
    requiredLevel: SkillProficiencyLevel;
    isCritical?: boolean;
    recommendedCourseId?: string;
  }[];
}

export interface SkillGapItemResponse {
  id: string;
  skillName: string;
  currentLevel: string;
  targetLevel: string;
  gapNumeric: number;
  priority: string;
  recommendedCourseId?: string | null;
}

export interface SkillGapProfileResponse {
  id: string;
  employeeId: string;
  overallGapScore: number;
  criticalGapsCount: number;
  readinessLevel: string;
  assessedAt: Date;
  items: SkillGapItemResponse[];
}
