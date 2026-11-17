import { Prisma, RewardCatalog, RewardRedemption, RewardTransaction } from '@prisma/client';
import { prisma } from '../../config/database';
import { CreateRewardCatalogItemDto, ListCatalogQuery, RedeemRewardDto, UpdateRewardCatalogItemDto } from './rewards.types';

export class RewardsRepository {
  public async createCatalogItem(
    organizationId: string,
    data: CreateRewardCatalogItemDto
  ): Promise<RewardCatalog> {
    return prisma.rewardCatalog.create({
      data: {
        organizationId,
        title: data.title,
        description: data.description,
        rewardType: data.rewardType || 'MERCHANDISE',
        pointsCost: data.pointsCost,
        stockQuantity: data.stockQuantity !== undefined ? data.stockQuantity : 100,
        imageUrl: data.imageUrl,
        isActive: data.isActive !== undefined ? data.isActive : true,
        expiryDate: data.expiryDate ? new Date(data.expiryDate) : null,
      },
    });
  }

  public async findCatalogItemById(organizationId: string, id: string): Promise<RewardCatalog | null> {
    return prisma.rewardCatalog.findFirst({
      where: { id, organizationId },
    });
  }

  public async findCatalogItems(
    organizationId: string,
    query: ListCatalogQuery
  ): Promise<{ items: RewardCatalog[]; total: number }> {
    const where: Prisma.RewardCatalogWhereInput = {
      organizationId,
      ...(query.rewardType ? { rewardType: query.rewardType } : {}),
      ...(query.isActive !== undefined ? { isActive: query.isActive } : {}),
    };

    const page = query.page && query.page > 0 ? query.page : 1;
    const limit = query.limit && query.limit > 0 ? query.limit : 20;
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      prisma.rewardCatalog.findMany({
        where,
        skip,
        take: limit,
        orderBy: { pointsCost: 'asc' },
      }),
      prisma.rewardCatalog.count({ where }),
    ]);

    return { items, total };
  }

  public async updateCatalogItem(
    _organizationId: string,
    id: string,
    data: UpdateRewardCatalogItemDto
  ): Promise<RewardCatalog> {
    return prisma.rewardCatalog.update({
      where: { id },
      data: {
        ...(data.title ? { title: data.title } : {}),
        ...(data.description ? { description: data.description } : {}),
        ...(data.pointsCost ? { pointsCost: data.pointsCost } : {}),
        ...(data.stockQuantity !== undefined ? { stockQuantity: data.stockQuantity } : {}),
        ...(data.imageUrl ? { imageUrl: data.imageUrl } : {}),
        ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
        ...(data.expiryDate ? { expiryDate: new Date(data.expiryDate) } : {}),
      },
    });
  }

  public async getUserTransactions(
    organizationId: string,
    userId: string
  ): Promise<RewardTransaction[]> {
    return prisma.rewardTransaction.findMany({
      where: { organizationId, userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  public async createRedemption(
    organizationId: string,
    userId: string,
    catalogItem: RewardCatalog,
    dto: RedeemRewardDto,
    balanceAfter: number
  ): Promise<RewardRedemption> {
    return prisma.$transaction(async (tx) => {
      // 1. Decrement stock
      await tx.rewardCatalog.update({
        where: { id: catalogItem.id },
        data: { stockQuantity: { decrement: 1 } },
      });

      // 2. Record debit transaction
      await tx.rewardTransaction.create({
        data: {
          organizationId,
          userId,
          amount: -catalogItem.pointsCost,
          balanceAfter,
          transactionType: 'REDEMPTION',
          referenceId: catalogItem.id,
          description: `Redeemed: ${catalogItem.title}`,
        },
      });

      // 3. Create redemption record
      return tx.rewardRedemption.create({
        data: {
          organizationId,
          catalogItemId: catalogItem.id,
          userId,
          pointsSpent: catalogItem.pointsCost,
          status: 'PENDING',
          shippingAddress: dto.shippingAddress,
          notes: dto.notes,
        },
        include: { catalogItem: true },
      });
    });
  }

  public async findRedemptionById(organizationId: string, id: string): Promise<any> {
    return prisma.rewardRedemption.findFirst({
      where: { id, organizationId },
      include: { catalogItem: true },
    });
  }

  public async updateRedemptionStatus(
    _organizationId: string,
    id: string,
    status: any,
    fulfilledById: string,
    voucherCode?: string,
    notes?: string
  ): Promise<RewardRedemption> {
    return prisma.rewardRedemption.update({
      where: { id },
      data: {
        status,
        fulfilledById,
        fulfilledAt: status === 'FULFILLED' ? new Date() : undefined,
        voucherCode,
        notes,
      },
      include: { catalogItem: true },
    });
  }

  public async refundPoints(
    organizationId: string,
    userId: string,
    amount: number,
    referenceId: string,
    description: string
  ): Promise<void> {
    const lastTx = await prisma.rewardTransaction.findFirst({
      where: { organizationId, userId },
      orderBy: { createdAt: 'desc' },
    });
    const currentBalance = lastTx ? lastTx.balanceAfter : 0;

    await prisma.rewardTransaction.create({
      data: {
        organizationId,
        userId,
        amount,
        balanceAfter: currentBalance + amount,
        transactionType: 'ADJUSTMENT',
        referenceId,
        description,
      },
    });
  }
}

export const rewardsRepository = new RewardsRepository();
