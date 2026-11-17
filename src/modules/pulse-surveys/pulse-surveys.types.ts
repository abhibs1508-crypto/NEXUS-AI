import { PulseCadence } from '@prisma/client';

export interface CreatePulseCampaignDto {
  title: string;
  cadence: PulseCadence;
  questionText: string;
  isActive?: boolean;
}

export interface SubmitPulseResponseDto {
  score: number; // 1 to 5
  comment?: string;
}

export interface ListPulseCampaignsQuery {
  isActive?: boolean;
  page?: number;
  limit?: number;
}
