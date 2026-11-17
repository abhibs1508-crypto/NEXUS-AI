import { PulseSurveyCampaign, PulseSurveyResponse } from '@prisma/client';
import { BadRequestError, NotFoundError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { pulseSurveyEngine } from '../employee-experience-engines/pulse-survey.engine';
import { pulseSurveysRepository, PulseSurveysRepository } from './pulse-surveys.repository';
import { CreatePulseCampaignDto, ListPulseCampaignsQuery, SubmitPulseResponseDto } from './pulse-surveys.types';

export class PulseSurveysService {
  constructor(private readonly repository: PulseSurveysRepository = pulseSurveysRepository) {}

  public async createCampaign(
    organizationId: string,
    userId: string,
    dto: CreatePulseCampaignDto
  ): Promise<PulseSurveyCampaign> {
    const nextScheduled = pulseSurveyEngine.calculateNextScheduledDate(dto.cadence);
    const campaign = await this.repository.createCampaign(organizationId, dto, nextScheduled);

    await auditService.record({
      organizationId,
      userId,
      action: 'PULSE_SURVEY_SENT',
      resource: 'PulseSurveyCampaign',
      resourceId: campaign.id,
      newValue: { title: campaign.title, cadence: campaign.cadence },
    });

    return campaign;
  }

  public async getCampaignById(organizationId: string, id: string): Promise<any> {
    const campaign = await this.repository.findCampaignById(organizationId, id);
    if (!campaign) {
      throw new NotFoundError('Pulse survey campaign not found', ErrorCode.PULSE_CAMPAIGN_NOT_FOUND);
    }
    return campaign;
  }

  public async listCampaigns(
    organizationId: string,
    query: ListPulseCampaignsQuery
  ): Promise<{ items: any[]; total: number }> {
    return this.repository.findCampaigns(organizationId, query);
  }

  public async submitResponse(
    organizationId: string,
    campaignId: string,
    userId: string | null,
    dto: SubmitPulseResponseDto
  ): Promise<PulseSurveyResponse> {
    const campaign = await this.getCampaignById(organizationId, campaignId);
    if (!campaign.isActive) {
      throw new BadRequestError('This pulse survey campaign is no longer active');
    }

    const sentiment = pulseSurveyEngine.classifySentiment(dto.score, 5);
    return this.repository.submitResponse(campaignId, userId, dto, sentiment);
  }

  public async getCampaignAnalytics(organizationId: string, campaignId: string): Promise<any> {
    const campaign = await this.getCampaignById(organizationId, campaignId);
    const scores = (campaign.responses || []).map((r: any) => r.score);

    const evaluation = pulseSurveyEngine.evaluateCampaign({
      cadence: campaign.cadence,
      lastSentAt: campaign.lastSentAt,
      scores,
    });

    return {
      campaignId: campaign.id,
      title: campaign.title,
      cadence: campaign.cadence,
      questionText: campaign.questionText,
      evaluation,
    };
  }
}

export const pulseSurveysService = new PulseSurveysService();
