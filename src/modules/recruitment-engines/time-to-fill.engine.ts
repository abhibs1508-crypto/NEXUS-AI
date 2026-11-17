/**
 * NEXUS AI - Time-To-Fill Engine
 * Hiring Velocity, Funnel Stage Duration & ATS Bottleneck Analytics
 */

export interface StageTimestamp {
  stage: string;
  enteredAt: Date | string;
  completedAt?: Date | string | null;
}

export interface PipelineVelocityInput {
  requisitionApprovedAt?: Date | string | null;
  applicationAppliedAt: Date | string;
  offerAcceptedAt?: Date | string | null;
  hiredAt?: Date | string | null;
  stages: StageTimestamp[];
}

export interface StageDurationResult {
  stage: string;
  durationDays: number;
  isBottleneck: boolean;
  benchmarkDays: number;
}

export interface VelocityAnalysisResult {
  timeToFillDays: number | null; // Requisition Approval -> Hire
  timeToHireDays: number | null; // Application -> Offer Acceptance / Hire
  totalPipelineDays: number;
  stages: StageDurationResult[];
  bottlenecks: string[];
  velocityRating: 'EXEMPLARY' | 'ON_TRACK' | 'SLOW' | 'CRITICALLY_DELAYED';
}

const DEFAULT_STAGE_BENCHMARKS: Record<string, number> = {
  SOURCED: 5,
  APPLIED: 3,
  SCREENING: 4,
  ASSESSMENT: 5,
  INTERVIEW: 10,
  OFFER: 5,
};

export class TimeToFillEngine {
  public static analyzeVelocity(input: PipelineVelocityInput): VelocityAnalysisResult {
    const appliedTime = new Date(input.applicationAppliedAt).getTime();
    const nowTime = Date.now();

    const endTime = input.hiredAt
      ? new Date(input.hiredAt).getTime()
      : input.offerAcceptedAt
        ? new Date(input.offerAcceptedAt).getTime()
        : nowTime;

    const timeToHireDays = Math.max(
      0,
      Math.round(((endTime - appliedTime) / (1000 * 3600 * 24)) * 10) / 10
    );

    let timeToFillDays: number | null = null;
    if (input.requisitionApprovedAt) {
      const reqTime = new Date(input.requisitionApprovedAt).getTime();
      timeToFillDays = Math.max(
        0,
        Math.round(((endTime - reqTime) / (1000 * 3600 * 24)) * 10) / 10
      );
    }

    const stages: StageDurationResult[] = [];
    const bottlenecks: string[] = [];

    for (const s of input.stages) {
      const sStart = new Date(s.enteredAt).getTime();
      const sEnd = s.completedAt ? new Date(s.completedAt).getTime() : nowTime;
      const durationDays = Math.max(0, Math.round(((sEnd - sStart) / (1000 * 3600 * 24)) * 10) / 10);
      const benchmarkDays = DEFAULT_STAGE_BENCHMARKS[s.stage] ?? 7;
      const isBottleneck = durationDays > benchmarkDays * 1.5;

      if (isBottleneck) {
        bottlenecks.push(
          `Stage '${s.stage}' took ${durationDays} days (SLA Benchmark: ${benchmarkDays} days)`
        );
      }

      stages.push({
        stage: s.stage,
        durationDays,
        isBottleneck,
        benchmarkDays,
      });
    }

    let velocityRating: 'EXEMPLARY' | 'ON_TRACK' | 'SLOW' | 'CRITICALLY_DELAYED';
    if (timeToHireDays <= 20 && bottlenecks.length === 0) {
      velocityRating = 'EXEMPLARY';
    } else if (timeToHireDays <= 35 && bottlenecks.length <= 1) {
      velocityRating = 'ON_TRACK';
    } else if (timeToHireDays <= 60) {
      velocityRating = 'SLOW';
    } else {
      velocityRating = 'CRITICALLY_DELAYED';
    }

    return {
      timeToFillDays,
      timeToHireDays,
      totalPipelineDays: timeToHireDays,
      stages,
      bottlenecks,
      velocityRating,
    };
  }
}
