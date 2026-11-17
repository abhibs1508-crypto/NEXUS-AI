export interface LeadershipCompetencyInput {
  strategicThinking: number; // 0 - 100
  peopleManagement: number; // 0 - 100
  conflictResolution: number; // 0 - 100
  deliveryExecution: number; // 0 - 100
  executiveCommunication: number; // 0 - 100
}

export interface LeadershipEvaluationInput {
  competencies: LeadershipCompetencyInput;
  programCompleted: boolean;
  capstoneProjectScore?: number; // 0 - 100
  mentorFeedbackRating?: number; // 1.0 - 5.0
  tenureYears: number;
  flightRisk: 'LOW' | 'MEDIUM' | 'HIGH';
}

export interface LeadershipReadinessResult {
  readinessScore: number; // 0 - 100
  competencyAverage: number; // 40% weight
  programMilestoneScore: number; // 25% weight
  tenureScore: number; // 15% weight
  retentionConfidenceScore: number; // 20% weight
  readinessLevel: 'READY_NOW' | 'READY_IN_1_YEAR' | 'DEVELOPING' | 'NOT_READY';
  flightRisk: 'LOW' | 'MEDIUM' | 'HIGH';
  strengths: string[];
  developmentAreas: string[];
}

export class LeadershipReadinessEngine {
  /**
   * Computes executive leadership readiness index and bench depth readiness level.
   */
  public evaluateLeadership(input: LeadershipEvaluationInput): LeadershipReadinessResult {
    const c = input.competencies;
    const competencyValues = [
      { name: 'Strategic Thinking', val: c.strategicThinking },
      { name: 'People Management & Coaching', val: c.peopleManagement },
      { name: 'Conflict Resolution', val: c.conflictResolution },
      { name: 'Delivery Execution', val: c.deliveryExecution },
      { name: 'Executive Communication', val: c.executiveCommunication },
    ];

    const competencyAverage = Number(
      (
        (c.strategicThinking +
          c.peopleManagement +
          c.conflictResolution +
          c.deliveryExecution +
          c.executiveCommunication) /
        5.0
      ).toFixed(1)
    );

    // 2. Program Milestone Component (25%)
    let programScore = input.programCompleted ? 80.0 : 40.0;
    if (input.capstoneProjectScore !== undefined) {
      programScore = programScore * 0.5 + input.capstoneProjectScore * 0.5;
    }
    if (input.mentorFeedbackRating !== undefined) {
      const mentorScore = ((input.mentorFeedbackRating - 1.0) / 4.0) * 100;
      programScore = programScore * 0.7 + mentorScore * 0.3;
    }
    const programMilestoneScore = Number(programScore.toFixed(1));

    // 3. Tenure & Organizational Depth Score (15%)
    // 3+ years tenure gives full 100 score
    const tenureScore = Number(Math.min(100, (input.tenureYears / 3.0) * 100).toFixed(1));

    // 4. Retention & Flight Risk Confidence Score (20%)
    let retentionConfidenceScore = 90.0;
    if (input.flightRisk === 'HIGH') {
      retentionConfidenceScore = 30.0;
    } else if (input.flightRisk === 'MEDIUM') {
      retentionConfidenceScore = 65.0;
    }

    // Weighted composite
    const readinessScore = Number(
      (
        competencyAverage * 0.4 +
        programMilestoneScore * 0.25 +
        tenureScore * 0.15 +
        retentionConfidenceScore * 0.2
      ).toFixed(2)
    );

    let readinessLevel: 'READY_NOW' | 'READY_IN_1_YEAR' | 'DEVELOPING' | 'NOT_READY';
    if (readinessScore >= 80 && input.flightRisk !== 'HIGH' && competencyAverage >= 75) {
      readinessLevel = 'READY_NOW';
    } else if (readinessScore >= 65) {
      readinessLevel = 'READY_IN_1_YEAR';
    } else if (readinessScore >= 45) {
      readinessLevel = 'DEVELOPING';
    } else {
      readinessLevel = 'NOT_READY';
    }

    const strengths = competencyValues
      .filter((item) => item.val >= 75)
      .map((item) => item.name);

    const developmentAreas = competencyValues
      .filter((item) => item.val < 70)
      .map((item) => item.name);

    return {
      readinessScore,
      competencyAverage,
      programMilestoneScore,
      tenureScore,
      retentionConfidenceScore,
      readinessLevel,
      flightRisk: input.flightRisk,
      strengths,
      developmentAreas,
    };
  }
}

export const leadershipReadinessEngine = new LeadershipReadinessEngine();
