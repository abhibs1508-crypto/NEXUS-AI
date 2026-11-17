import { RecognitionAward, RecognitionCategory, RecognitionNomination } from '@prisma/client';
import { BadRequestError, NotFoundError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { LeaderboardEntry, PerformanceReviewRecognitionImpact, recognitionEngine } from '../employee-experience-engines/recognition.engine';
import { recognitionRepository, RecognitionRepository } from './recognition.repository';
import { CreateCategoryDto, CreateNominationDto, GrantRecognitionDto, ListAwardsQuery, ReviewNominationDto } from './recognition.types';

export class RecognitionService {
  constructor(private readonly repository: RecognitionRepository = recognitionRepository) {}

  public async grantRecognition(
    organizationId: string,
    giverId: string,
    dto: GrantRecognitionDto
  ): Promise<RecognitionAward> {
    const validation = recognitionEngine.validateRecognition({
      giverId,
      receiverId: dto.receiverId,
      recognitionType: dto.recognitionType || 'PEER_TO_PEER',
      points: dto.points,
      message: dto.message,
      categoryId: dto.categoryId,
    });

    if (!validation.isValid) {
      throw new BadRequestError(validation.error || 'Invalid recognition parameters');
    }

    const award = await this.repository.createAward(
      organizationId,
      giverId,
      dto,
      validation.calculatedPoints
    );

    await auditService.record({
      organizationId,
      userId: giverId,
      action: 'RECOGNITION_GRANTED',
      resource: 'RecognitionAward',
      resourceId: award.id,
      newValue: { receiverId: award.receiverId, points: award.points },
    });

    return award;
  }

  public async listAwards(
    organizationId: string,
    query: ListAwardsQuery
  ): Promise<{ items: RecognitionAward[]; total: number }> {
    return this.repository.findAwards(organizationId, query);
  }

  public async getAwardById(organizationId: string, id: string): Promise<RecognitionAward> {
    const award = await this.repository.findAwardById(organizationId, id);
    if (!award) {
      throw new NotFoundError('Recognition award not found', ErrorCode.RECOGNITION_AWARD_NOT_FOUND);
    }
    return award;
  }

  public async getLeaderboard(organizationId: string): Promise<LeaderboardEntry[]> {
    const awards = await this.repository.findAllAwardsForLeaderboard(organizationId);
    return recognitionEngine.generateLeaderboard(awards);
  }

  public async createNomination(
    organizationId: string,
    nominatorId: string,
    dto: CreateNominationDto
  ): Promise<RecognitionNomination> {
    return this.repository.createNomination(organizationId, nominatorId, dto);
  }

  public async reviewNomination(
    organizationId: string,
    nominationId: string,
    reviewerId: string,
    dto: ReviewNominationDto
  ): Promise<RecognitionNomination> {
    const nomination = await this.repository.findNominationById(organizationId, nominationId);
    if (!nomination) {
      throw new NotFoundError('Nomination not found', ErrorCode.RECOGNITION_NOMINATION_NOT_FOUND);
    }

    const updated = await this.repository.updateNominationStatus(
      nominationId,
      dto.status,
      reviewerId,
      dto.reviewNotes
    );

    // If approved, automatically grant recognition award
    if (dto.status === 'APPROVED') {
      await this.grantRecognition(organizationId, nomination.nominatorId, {
        receiverId: nomination.nomineeId,
        categoryId: nomination.categoryId,
        recognitionType: 'LEADERSHIP',
        title: `Nomination Award: ${nomination.category?.name || 'Excellence'}`,
        message: nomination.reason,
        points: nomination.category?.defaultPoints || 250,
      });
    }

    return updated;
  }

  public async createCategory(
    organizationId: string,
    dto: CreateCategoryDto
  ): Promise<RecognitionCategory> {
    return this.repository.createCategory(organizationId, dto);
  }

  public async listCategories(organizationId: string): Promise<RecognitionCategory[]> {
    return this.repository.findCategories(organizationId);
  }

  /**
   * Sprint 5 Integration: Map employee's recognition history into performance review input
   */
  public async getPerformanceReviewImpact(
    organizationId: string,
    employeeId: string
  ): Promise<PerformanceReviewRecognitionImpact> {
    const { items } = await this.repository.findAwards(organizationId, { receiverId: employeeId, limit: 100 });
    return recognitionEngine.mapToPerformanceReviewImpact(
      employeeId,
      items.map((a) => ({
        title: a.title,
        message: a.message,
        points: a.points,
        categoryName: a.category?.name,
      }))
    );
  }
}

export const recognitionService = new RecognitionService();
