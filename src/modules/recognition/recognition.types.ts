import { RecognitionType } from '@prisma/client';

export interface GrantRecognitionDto {
  receiverId: string;
  categoryId?: string;
  recognitionType?: RecognitionType;
  title: string;
  message: string;
  points?: number;
  badgeUrl?: string;
  isPublic?: boolean;
}

export interface CreateNominationDto {
  nomineeId: string;
  categoryId: string;
  reason: string;
}

export interface ReviewNominationDto {
  status: 'APPROVED' | 'REJECTED';
  reviewNotes?: string;
}

export interface CreateCategoryDto {
  name: string;
  code: string;
  description?: string;
  defaultPoints?: number;
  badgeIcon?: string;
}

export interface ListAwardsQuery {
  receiverId?: string;
  giverId?: string;
  recognitionType?: RecognitionType;
  page?: number;
  limit?: number;
}
