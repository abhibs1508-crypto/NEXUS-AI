import { Prisma, RecognitionAward, RecognitionCategory, RecognitionNomination } from '@prisma/client';
import { prisma } from '../../config/database';
import { CreateCategoryDto, CreateNominationDto, GrantRecognitionDto, ListAwardsQuery } from './recognition.types';

export class RecognitionRepository {
  public async createAward(
    organizationId: string,
    giverId: string,
    data: GrantRecognitionDto,
    points: number
  ): Promise<RecognitionAward> {
    return prisma.$transaction(async (tx) => {
      const award = await tx.recognitionAward.create({
        data: {
          organizationId,
          giverId,
          receiverId: data.receiverId,
          categoryId: data.categoryId,
          recognitionType: data.recognitionType || 'PEER_TO_PEER',
          title: data.title,
          message: data.message,
          points,
          badgeUrl: data.badgeUrl,
          isPublic: data.isPublic !== undefined ? data.isPublic : true,
        },
        include: { category: true },
      });

      // Credit points to receiver's reward transactions
      if (points > 0) {
        const lastTx = await tx.rewardTransaction.findFirst({
          where: { organizationId, userId: data.receiverId },
          orderBy: { createdAt: 'desc' },
        });
        const prevBalance = lastTx ? lastTx.balanceAfter : 0;
        await tx.rewardTransaction.create({
          data: {
            organizationId,
            userId: data.receiverId,
            amount: points,
            balanceAfter: prevBalance + points,
            transactionType: 'REWARD_EARNED',
            referenceId: award.id,
            description: `Recognition award: ${data.title}`,
          },
        });
      }

      return award;
    });
  }

  public async findAwards(
    organizationId: string,
    query: ListAwardsQuery
  ): Promise<{ items: any[]; total: number }> {
    const where: Prisma.RecognitionAwardWhereInput = {
      organizationId,
      ...(query.receiverId ? { receiverId: query.receiverId } : {}),
      ...(query.giverId ? { giverId: query.giverId } : {}),
      ...(query.recognitionType ? { recognitionType: query.recognitionType } : {}),
    };

    const page = query.page && query.page > 0 ? query.page : 1;
    const limit = query.limit && query.limit > 0 ? query.limit : 20;
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      prisma.recognitionAward.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { category: true },
      }),
      prisma.recognitionAward.count({ where }),
    ]);

    return { items, total };
  }

  public async findAwardById(organizationId: string, id: string): Promise<any> {
    return prisma.recognitionAward.findFirst({
      where: { id, organizationId },
      include: { category: true },
    });
  }

  public async findAllAwardsForLeaderboard(
    organizationId: string
  ): Promise<Array<{ giverId: string; receiverId: string; points: number }>> {
    return prisma.recognitionAward.findMany({
      where: { organizationId },
      select: { giverId: true, receiverId: true, points: true },
    });
  }

  public async createNomination(
    organizationId: string,
    nominatorId: string,
    data: CreateNominationDto
  ): Promise<RecognitionNomination> {
    return prisma.recognitionNomination.create({
      data: {
        organizationId,
        nominatorId,
        nomineeId: data.nomineeId,
        categoryId: data.categoryId,
        reason: data.reason,
        status: 'PENDING',
      },
      include: { category: true },
    });
  }

  public async findNominationById(organizationId: string, id: string): Promise<any> {
    return prisma.recognitionNomination.findFirst({
      where: { id, organizationId },
      include: { category: true },
    });
  }

  public async updateNominationStatus(
    id: string,
    status: 'APPROVED' | 'REJECTED',
    reviewerId: string,
    reviewNotes?: string
  ): Promise<RecognitionNomination> {
    return prisma.recognitionNomination.update({
      where: { id },
      data: {
        status,
        reviewedById: reviewerId,
        reviewedAt: new Date(),
        reviewNotes,
      },
      include: { category: true },
    });
  }

  public async createCategory(
    organizationId: string,
    data: CreateCategoryDto
  ): Promise<RecognitionCategory> {
    return prisma.recognitionCategory.create({
      data: {
        organizationId,
        name: data.name,
        code: data.code,
        description: data.description,
        defaultPoints: data.defaultPoints || 100,
        badgeIcon: data.badgeIcon,
      },
    });
  }

  public async findCategories(organizationId: string): Promise<RecognitionCategory[]> {
    return prisma.recognitionCategory.findMany({
      where: { organizationId, isActive: true },
      orderBy: { name: 'asc' },
    });
  }
}

export const recognitionRepository = new RecognitionRepository();
