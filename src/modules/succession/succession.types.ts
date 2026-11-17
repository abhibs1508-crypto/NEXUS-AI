import { SuccessionReadiness } from '@prisma/client';

export interface CreateSuccessionPlanInput {
  designationId: string;
  currentIncumbentId?: string;
  criticality?: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  riskOfVacancy?: 'LOW' | 'MEDIUM' | 'HIGH';
  impactOfVacancy?: 'LOW' | 'MEDIUM' | 'HIGH';
  emergencySuccessorId?: string;
}

export interface NominateSuccessorCandidateInput {
  employeeId: string;
  readiness?: SuccessionReadiness;
  performanceRating?: number;
  potentialRating?: number;
  tenureMonths?: number;
  skillMatchPercentage?: number;
  leadershipScore?: number;
  developmentPlan?: string;
  nominationNotes?: string;
}

export interface SuccessionFilterQuery {
  page?: number;
  limit?: number;
  criticality?: string;
}
