import { LeadershipProgramStatus } from '@prisma/client';

export interface CreateLeadershipProgramDto {
  title: string;
  description?: string;
  cohortName: string;
  startDate: string;
  endDate: string;
  status?: LeadershipProgramStatus;
}

export interface EnrollLeadershipParticipantDto {
  employeeId: string;
}

export interface CreateOrUpdateLeadershipProfileDto {
  employeeId: string;
  targetRole: string;
  mentorId?: string;
  currentProgramId?: string;
  flightRisk?: 'LOW' | 'MEDIUM' | 'HIGH';
  strengths?: string[];
  developmentAreas?: string[];
}

export interface EvaluateLeadershipReadinessDto {
  strategicThinking: number; // 0 - 100
  peopleManagement: number; // 0 - 100
  conflictResolution: number; // 0 - 100
  deliveryExecution: number; // 0 - 100
  executiveCommunication: number; // 0 - 100
  capstoneProjectScore?: number;
  mentorFeedbackRating?: number;
}
