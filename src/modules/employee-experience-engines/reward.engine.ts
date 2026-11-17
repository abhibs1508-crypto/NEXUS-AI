import { RewardRedemptionStatus } from '@prisma/client';

export interface CatalogItemValidationInput {
  isActive: boolean;
  stockQuantity: number;
  pointsCost: number;
  expiryDate?: Date | null;
  userPointsBalance: number;
}

export interface RedemptionEligibilityResult {
  isEligible: boolean;
  reason?: string;
  pointsCost: number;
}

export class RewardEngine {
  /**
   * Calculate point balance from transaction history
   */
  public calculatePointBalance(transactions: Array<{ amount: number }>): number {
    return transactions.reduce((acc, t) => acc + t.amount, 0);
  }

  /**
   * Validate whether user has sufficient balance and item is eligible
   */
  public validateRedemptionEligibility(input: CatalogItemValidationInput): RedemptionEligibilityResult {
    if (!input.isActive) {
      return {
        isEligible: false,
        reason: 'Reward catalog item is currently inactive',
        pointsCost: input.pointsCost,
      };
    }

    if (input.stockQuantity <= 0) {
      return {
        isEligible: false,
        reason: 'Reward item is out of stock',
        pointsCost: input.pointsCost,
      };
    }

    if (input.expiryDate && new Date(input.expiryDate) < new Date()) {
      return {
        isEligible: false,
        reason: 'Reward item offer has expired',
        pointsCost: input.pointsCost,
      };
    }

    if (input.userPointsBalance < input.pointsCost) {
      return {
        isEligible: false,
        reason: `Insufficient reward points. Required: ${input.pointsCost}, Available: ${input.userPointsBalance}`,
        pointsCost: input.pointsCost,
      };
    }

    return {
      isEligible: true,
      pointsCost: input.pointsCost,
    };
  }

  /**
   * Generate digital voucher code for gift cards or training credits
   */
  public generateVoucherCode(prefix: string = 'NEXUS'): string {
    const randomChars = Math.random().toString(36).substring(2, 8).toUpperCase();
    const timestamp = Date.now().toString(36).substring(3, 7).toUpperCase();
    return `${prefix}-${randomChars}-${timestamp}`;
  }

  /**
   * Validate status transitions
   */
  public canTransition(
    currentStatus: RewardRedemptionStatus,
    newStatus: RewardRedemptionStatus
  ): boolean {
    const validTransitions: Record<RewardRedemptionStatus, RewardRedemptionStatus[]> = {
      [RewardRedemptionStatus.PENDING]: [
        RewardRedemptionStatus.APPROVED,
        RewardRedemptionStatus.REJECTED,
        RewardRedemptionStatus.CANCELLED,
      ],
      [RewardRedemptionStatus.APPROVED]: [
        RewardRedemptionStatus.FULFILLED,
        RewardRedemptionStatus.CANCELLED,
      ],
      [RewardRedemptionStatus.FULFILLED]: [],
      [RewardRedemptionStatus.REJECTED]: [],
      [RewardRedemptionStatus.CANCELLED]: [],
    };

    return validTransitions[currentStatus]?.includes(newStatus) ?? false;
  }

  /**
   * Determine if points should be refunded based on status transition
   */
  public shouldRefundPoints(
    previousStatus: RewardRedemptionStatus,
    newStatus: RewardRedemptionStatus
  ): boolean {
    if (
      (previousStatus === RewardRedemptionStatus.PENDING || previousStatus === RewardRedemptionStatus.APPROVED) &&
      (newStatus === RewardRedemptionStatus.REJECTED || newStatus === RewardRedemptionStatus.CANCELLED)
    ) {
      return true;
    }
    return false;
  }
}

export const rewardEngine = new RewardEngine();
