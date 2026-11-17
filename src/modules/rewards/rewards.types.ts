import { RewardRedemptionStatus, RewardType } from '@prisma/client';

export interface CreateRewardCatalogItemDto {
  title: string;
  description?: string;
  rewardType?: RewardType;
  pointsCost: number;
  stockQuantity?: number;
  imageUrl?: string;
  isActive?: boolean;
  expiryDate?: string;
}

export interface UpdateRewardCatalogItemDto {
  title?: string;
  description?: string;
  pointsCost?: number;
  stockQuantity?: number;
  imageUrl?: string;
  isActive?: boolean;
  expiryDate?: string;
}

export interface RedeemRewardDto {
  catalogItemId: string;
  shippingAddress?: string;
  notes?: string;
}

export interface UpdateRedemptionStatusDto {
  status: RewardRedemptionStatus;
  voucherCode?: string;
  notes?: string;
}

export interface ListCatalogQuery {
  rewardType?: RewardType;
  isActive?: boolean;
  page?: number;
  limit?: number;
}
