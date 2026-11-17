import { RewardCatalog, RewardRedemption } from '@prisma/client';
import { BadRequestError, NotFoundError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { rewardEngine } from '../employee-experience-engines/reward.engine';
import { rewardsRepository, RewardsRepository } from './rewards.repository';
import {
  CreateRewardCatalogItemDto,
  ListCatalogQuery,
  RedeemRewardDto,
  UpdateRedemptionStatusDto,
  UpdateRewardCatalogItemDto,
} from './rewards.types';

export class RewardsService {
  constructor(private readonly repository: RewardsRepository = rewardsRepository) {}

  public async createCatalogItem(
    organizationId: string,
    dto: CreateRewardCatalogItemDto
  ): Promise<RewardCatalog> {
    return this.repository.createCatalogItem(organizationId, dto);
  }

  public async getCatalogItemById(organizationId: string, id: string): Promise<RewardCatalog> {
    const item = await this.repository.findCatalogItemById(organizationId, id);
    if (!item) {
      throw new NotFoundError('Reward catalog item not found', ErrorCode.REWARD_ITEM_NOT_FOUND);
    }
    return item;
  }

  public async listCatalog(
    organizationId: string,
    query: ListCatalogQuery
  ): Promise<{ items: RewardCatalog[]; total: number }> {
    return this.repository.findCatalogItems(organizationId, query);
  }

  public async updateCatalogItem(
    organizationId: string,
    id: string,
    dto: UpdateRewardCatalogItemDto
  ): Promise<RewardCatalog> {
    await this.getCatalogItemById(organizationId, id);
    return this.repository.updateCatalogItem(organizationId, id, dto);
  }

  public async getUserWallet(
    organizationId: string,
    userId: string
  ): Promise<{ balance: number; transactions: any[] }> {
    const transactions = await this.repository.getUserTransactions(organizationId, userId);
    const balance = rewardEngine.calculatePointBalance(transactions);
    return { balance, transactions };
  }

  public async redeemReward(
    organizationId: string,
    userId: string,
    dto: RedeemRewardDto
  ): Promise<RewardRedemption> {
    const item = await this.getCatalogItemById(organizationId, dto.catalogItemId);
    const wallet = await this.getUserWallet(organizationId, userId);

    const eligibility = rewardEngine.validateRedemptionEligibility({
      isActive: item.isActive,
      stockQuantity: item.stockQuantity,
      pointsCost: item.pointsCost,
      expiryDate: item.expiryDate,
      userPointsBalance: wallet.balance,
    });

    if (!eligibility.isEligible) {
      throw new BadRequestError(eligibility.reason || 'Not eligible for reward redemption');
    }

    const redemption = await this.repository.createRedemption(
      organizationId,
      userId,
      item,
      dto,
      wallet.balance - item.pointsCost
    );

    await auditService.record({
      organizationId,
      userId,
      action: 'REWARD_REDEEMED',
      resource: 'RewardRedemption',
      resourceId: redemption.id,
      newValue: { catalogItemId: item.id, pointsSpent: item.pointsCost },
    });

    return redemption;
  }

  public async updateRedemptionStatus(
    organizationId: string,
    id: string,
    reviewerId: string,
    dto: UpdateRedemptionStatusDto
  ): Promise<RewardRedemption> {
    const redemption = await this.repository.findRedemptionById(organizationId, id);
    if (!redemption) {
      throw new NotFoundError('Redemption not found', ErrorCode.REWARD_REDEMPTION_NOT_FOUND);
    }

    if (!rewardEngine.canTransition(redemption.status, dto.status)) {
      throw new BadRequestError(`Cannot transition from ${redemption.status} to ${dto.status}`);
    }

    let voucherCode = dto.voucherCode;
    if (dto.status === 'FULFILLED' && !voucherCode) {
      voucherCode = rewardEngine.generateVoucherCode();
    }

    // Check if points need to be refunded
    if (rewardEngine.shouldRefundPoints(redemption.status, dto.status)) {
      await this.repository.refundPoints(
        organizationId,
        redemption.userId,
        redemption.pointsSpent,
        redemption.id,
        `Refund for cancelled/rejected redemption: ${redemption.catalogItem?.title}`
      );
    }

    return this.repository.updateRedemptionStatus(
      organizationId,
      id,
      dto.status,
      reviewerId,
      voucherCode,
      dto.notes
    );
  }
}

export const rewardsService = new RewardsService();
