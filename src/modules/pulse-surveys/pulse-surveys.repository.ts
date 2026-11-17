import { Prisma, PulseSurveyCampaign, PulseSurveyResponse } from '@prisma/client';
import { prisma } from '../../config/database';
import { CreatePulseCampaignDto, ListPulseCampaignsQuery, SubmitPulseResponseDto } from './pulse-surveys.types';

export class PulseSurveysRepository {
  public async createCampaign(
    organizationId: string,
    data: CreatePulseCampaignDto,
    nextScheduledAt: Date
  ): Promise<PulseSurveyCampaign> {
    return prisma.pulseSurveyCampaign.create({
      data: {
        organizationId,
        title: data.title,
        cadence: data.cadence,
        questionText: data.questionText,
        isActive: data.isActive !== undefined ? data.isActive : true,
        lastSentAt: new Date(),
        nextScheduledAt,
      },
    });
  }

  public async findCampaignById(organizationId: string, id: string): Promise<any> {
    return prisma.pulseSurveyCampaign.findFirst({
      where: { id, organizationId },
      include: {
        responses: { orderBy: { submittedAt: 'desc' } },
      },
    });
  }

  public async findCampaigns(
    organizationId: string,
    query: ListPulseCampaignsQuery
  ): Promise<{ items: any[]; total: number }> {
    const where: Prisma.PulseSurveyCampaignWhereInput = {
      organizationId,
      ...(query.isActive !== undefined ? { isActive: query.isActive } : {}),
    };

    const page = query.page && query.page > 0 ? query.page : 1;
    const limit = query.limit && query.limit > 0 ? query.limit : 20;
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      prisma.pulseSurveyCampaign.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.pulseSurveyCampaign.count({ where }),
    ]);

    return { items, total };
  }

  public async submitResponse(
    campaignId: string,
    userId: string | null,
    dto: SubmitPulseResponseDto,
    sentiment: string
  ): Promise<PulseSurveyResponse> {
    return prisma.$transaction(async (tx) => {
      const response = await tx.pulseSurveyResponse.create({
        data: {
          campaignId,
          userId,
          score: dto.score,
          comment: dto.comment,
          sentiment,
        },
      });

      // Recalculate campaign average score
      const agg = await tx.pulseSurveyResponse.aggregate({
        where: { campaignId },
        _avg: { score: true },
        _count: { score: true },
      });

      await tx.pulseSurveyCampaign.update({
        where: { id: campaignId },
        data: {
          averageScore: Math.round((agg._avg.score || 0) * 10) / 10,
          responseCount: agg._count.score,
        },
      });

      return response;
    });
  }
}

export const pulseSurveysRepository = new PulseSurveysRepository();
