/**
 * NEXUS AI - Assessment Scoring Engine
 * Enterprise Automated Grading, MCQ Evaluation, Coding Challenge Scoring & Candidate Ranking
 */

export interface QuestionSubmission {
  questionId: string;
  questionType: 'SINGLE_CHOICE' | 'MULTIPLE_CHOICE' | 'CODING_CHALLENGE' | 'TEXT_ESSAY';
  maxPoints: number;
  candidateAnswer?: string | string[];
  correctAnswer?: string | string[];
  codingResult?: {
    testsPassed: number;
    totalTests: number;
    executionTimeMs?: number;
    memoryKb?: number;
  };
  manualScore?: number;
}

export interface AssessmentGradingInput {
  passingScore: number;
  durationMinutes: number;
  timeSpentSeconds: number;
  submissions: QuestionSubmission[];
}

export interface QuestionScoreDetail {
  questionId: string;
  pointsEarned: number;
  maxPoints: number;
  isCorrect: boolean;
  scorePercentage: number;
}

export interface AssessmentGradingResult {
  totalQuestions: number;
  correctAnswers: number;
  scoreEarned: number;
  maxScore: number;
  percentage: number;
  passed: boolean;
  speedBonusPercentage: number;
  compositeScore: number;
  breakdown: {
    mcqScore: number;
    mcqMax: number;
    codingScore: number;
    codingMax: number;
    essayScore: number;
    essayMax: number;
  };
  questionDetails: QuestionScoreDetail[];
}

export class AssessmentScoringEngine {
  /**
   * Evaluates candidate assessment submissions with automated grading, partial credits for coding,
   * category-specific breakdowns, and time-efficiency composite scoring.
   */
  public static gradeAssessment(input: AssessmentGradingInput): AssessmentGradingResult {
    let totalScoreEarned = 0;
    let totalMaxScore = 0;
    let correctCount = 0;

    let mcqScore = 0;
    let mcqMax = 0;
    let codingScore = 0;
    let codingMax = 0;
    let essayScore = 0;
    let essayMax = 0;

    const questionDetails: QuestionScoreDetail[] = [];

    for (const sub of input.submissions) {
      const maxPts = Math.max(0, sub.maxPoints);
      totalMaxScore += maxPts;
      let earned = 0;

      if (sub.questionType === 'SINGLE_CHOICE') {
        mcqMax += maxPts;
        if (
          sub.candidateAnswer &&
          sub.correctAnswer &&
          String(sub.candidateAnswer).trim().toLowerCase() ===
            String(sub.correctAnswer).trim().toLowerCase()
        ) {
          earned = maxPts;
          mcqScore += earned;
          correctCount++;
        }
      } else if (sub.questionType === 'MULTIPLE_CHOICE') {
        mcqMax += maxPts;
        const candidateArr = Array.isArray(sub.candidateAnswer)
          ? sub.candidateAnswer.map((s) => String(s).trim().toLowerCase())
          : [String(sub.candidateAnswer ?? '').trim().toLowerCase()];
        const correctArr = Array.isArray(sub.correctAnswer)
          ? sub.correctAnswer.map((s) => String(s).trim().toLowerCase())
          : [String(sub.correctAnswer ?? '').trim().toLowerCase()];

        const matched = candidateArr.filter((ans) => correctArr.includes(ans)).length;
        const incorrect = candidateArr.filter((ans) => !correctArr.includes(ans)).length;

        if (correctArr.length > 0 && incorrect === 0) {
          const ratio = matched / correctArr.length;
          earned = Math.round(ratio * maxPts * 100) / 100;
          if (ratio === 1) correctCount++;
        }
        mcqScore += earned;
      } else if (sub.questionType === 'CODING_CHALLENGE') {
        codingMax += maxPts;
        if (sub.codingResult && sub.codingResult.totalTests > 0) {
          const passRatio = sub.codingResult.testsPassed / sub.codingResult.totalTests;
          earned = Math.round(passRatio * maxPts * 100) / 100;
          if (passRatio === 1) correctCount++;
        } else if (sub.manualScore !== undefined) {
          earned = Math.min(maxPts, Math.max(0, sub.manualScore));
          if (earned === maxPts) correctCount++;
        }
        codingScore += earned;
      } else {
        // TEXT_ESSAY / BEHAVIORAL
        essayMax += maxPts;
        earned = Math.min(maxPts, Math.max(0, sub.manualScore ?? 0));
        if (earned >= maxPts * 0.8) correctCount++;
        essayScore += earned;
      }

      totalScoreEarned += earned;
      questionDetails.push({
        questionId: sub.questionId,
        pointsEarned: earned,
        maxPoints: maxPts,
        isCorrect: earned === maxPts,
        scorePercentage: maxPts > 0 ? Math.round((earned / maxPts) * 100) : 0,
      });
    }

    const percentage =
      totalMaxScore > 0 ? Math.round((totalScoreEarned / totalMaxScore) * 10000) / 100 : 0;
    const passed = percentage >= input.passingScore;

    // Time efficiency factor (if completed under 75% of allotted duration with passing score)
    const allottedSeconds = input.durationMinutes * 60;
    let speedBonusPercentage = 0;
    if (passed && allottedSeconds > 0 && input.timeSpentSeconds < allottedSeconds * 0.75) {
      const savedRatio = (allottedSeconds - input.timeSpentSeconds) / allottedSeconds;
      speedBonusPercentage = Math.round(savedRatio * 5 * 100) / 100; // up to 5% bonus
    }

    const compositeScore = Math.min(100, Math.round((percentage + speedBonusPercentage) * 100) / 100);

    return {
      totalQuestions: input.submissions.length,
      correctAnswers: correctCount,
      scoreEarned: Math.round(totalScoreEarned * 100) / 100,
      maxScore: totalMaxScore,
      percentage,
      passed,
      speedBonusPercentage,
      compositeScore,
      breakdown: {
        mcqScore: Math.round(mcqScore * 100) / 100,
        mcqMax,
        codingScore: Math.round(codingScore * 100) / 100,
        codingMax,
        essayScore: Math.round(essayScore * 100) / 100,
        essayMax,
      },
      questionDetails,
    };
  }

  /**
   * Ranks candidates based on composite assessment scores, percentile calculation, and tie-breakers
   */
  public static rankCandidates<T extends { id: string; compositeScore: number; timeSpentSeconds: number }>(
    candidates: T[]
  ): Array<T & { rank: number; percentile: number }> {
    const sorted = [...candidates].sort((a, b) => {
      if (b.compositeScore !== a.compositeScore) {
        return b.compositeScore - a.compositeScore;
      }
      return a.timeSpentSeconds - b.timeSpentSeconds;
    });

    const total = sorted.length;
    return sorted.map((candidate, index) => {
      const rank = index + 1;
      const percentile =
        total > 1 ? Math.round(((total - rank) / (total - 1)) * 10000) / 100 : 100;
      return {
        ...candidate,
        rank,
        percentile,
      };
    });
  }
}
