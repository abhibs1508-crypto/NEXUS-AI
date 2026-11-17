/**
 * NEXUS AI - Candidate Match Engine
 * Semantic & Syntactic Resume-to-Requisition Matching, Skill Overlap & Fit Scoring
 */

export interface CandidateMatchInput {
  candidateSkills: string[];
  candidateExperienceYears?: number | null;
  candidateTitle?: string | null;
  candidateSummary?: string | null;
  requiredSkills: string[];
  preferredSkills?: string[];
  requiredExperienceYears?: number | null;
  jobTitle?: string | null;
}

export interface CandidateMatchResult {
  matchScore: number; // 0 - 100
  matchGrade: 'STRONG_MATCH' | 'GOOD_MATCH' | 'PARTIAL_MATCH' | 'POOR_MATCH';
  skillMatchPercentage: number;
  matchedSkills: string[];
  missingSkills: string[];
  preferredSkillsMatched: string[];
  experienceScore: number;
  titleRelevanceScore: number;
  summaryHighlights: string[];
}

export class CandidateMatchEngine {
  public static calculateMatch(input: CandidateMatchInput): CandidateMatchResult {
    const normalize = (s: string) => s.trim().toLowerCase();

    const candidateSkillSet = new Set((input.candidateSkills || []).map(normalize));
    const requiredSkillsNorm = (input.requiredSkills || []).map(normalize);
    const preferredSkillsNorm = (input.preferredSkills || []).map(normalize);

    // 1. Skill Overlap
    const matchedSkills: string[] = [];
    const missingSkills: string[] = [];

    for (const reqSkill of requiredSkillsNorm) {
      if (candidateSkillSet.has(reqSkill)) {
        matchedSkills.push(reqSkill);
      } else {
        missingSkills.push(reqSkill);
      }
    }

    const preferredSkillsMatched: string[] = [];
    for (const prefSkill of preferredSkillsNorm) {
      if (candidateSkillSet.has(prefSkill)) {
        preferredSkillsMatched.push(prefSkill);
      }
    }

    const totalRequired = requiredSkillsNorm.length;
    const skillRatio = totalRequired > 0 ? matchedSkills.length / totalRequired : 1.0;
    const skillMatchPercentage = Math.round(skillRatio * 100);

    // 2. Experience Adherence
    const reqYears = Math.max(0, input.requiredExperienceYears ?? 0);
    const candYears = Math.max(0, input.candidateExperienceYears ?? 0);

    let experienceScore = 100;
    if (reqYears > 0) {
      if (candYears >= reqYears) {
        experienceScore = 100;
      } else {
        const ratio = candYears / reqYears;
        experienceScore = Math.max(0, Math.round(ratio * 100));
      }
    }

    // 3. Title & Keyword Relevance
    let titleRelevanceScore = 50;
    if (input.jobTitle && input.candidateTitle) {
      const jobWords = input.jobTitle.toLowerCase().split(/\s+/).filter((w) => w.length > 2);
      const candWords = input.candidateTitle.toLowerCase().split(/\s+/).filter((w) => w.length > 2);
      const common = jobWords.filter((w) => candWords.includes(w));
      if (common.length >= 2 || input.jobTitle.toLowerCase() === input.candidateTitle.toLowerCase()) {
        titleRelevanceScore = 100;
      } else if (common.length === 1) {
        titleRelevanceScore = 75;
      } else {
        titleRelevanceScore = 40;
      }
    }

    // Preferred skill bonus (up to 10 points)
    const preferredBonus =
      preferredSkillsNorm.length > 0
        ? Math.min(10, Math.round((preferredSkillsMatched.length / preferredSkillsNorm.length) * 10))
        : 0;

    // Composite Match Score: 50% Skills, 30% Experience, 20% Title relevance + bonus
    let matchScore = Math.round(
      skillMatchPercentage * 0.5 +
        experienceScore * 0.3 +
        titleRelevanceScore * 0.2 +
        preferredBonus
    );
    matchScore = Math.max(0, Math.min(100, matchScore));

    let matchGrade: 'STRONG_MATCH' | 'GOOD_MATCH' | 'PARTIAL_MATCH' | 'POOR_MATCH';
    if (matchScore >= 80) matchGrade = 'STRONG_MATCH';
    else if (matchScore >= 60) matchGrade = 'GOOD_MATCH';
    else if (matchScore >= 40) matchGrade = 'PARTIAL_MATCH';
    else matchGrade = 'POOR_MATCH';

    const summaryHighlights: string[] = [];
    if (matchedSkills.length > 0) {
      summaryHighlights.push(`Matches ${matchedSkills.length} required skill(s): ${matchedSkills.slice(0, 3).join(', ')}`);
    }
    if (missingSkills.length > 0) {
      summaryHighlights.push(`Lacks ${missingSkills.length} required skill(s): ${missingSkills.slice(0, 3).join(', ')}`);
    }
    if (candYears >= reqYears && reqYears > 0) {
      summaryHighlights.push(`Meets experience requirement (${candYears} yrs vs ${reqYears} yrs required)`);
    }

    return {
      matchScore,
      matchGrade,
      skillMatchPercentage,
      matchedSkills,
      missingSkills,
      preferredSkillsMatched,
      experienceScore,
      titleRelevanceScore,
      summaryHighlights,
    };
  }
}
