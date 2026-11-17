import { AppError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { candidatesRepository } from '../candidates/candidates.repository';
import { TalentPoolsRepository, talentPoolsRepository } from './talent-pools.repository';
import { AddCandidateToPoolInput, CreateTalentPoolInput, TalentPoolFilterQuery } from './talent-pools.types';

export class TalentPoolsService {
  constructor(private readonly repository: TalentPoolsRepository = talentPoolsRepository) {}

  public async createTalentPool(
    organizationId: string,
    input: CreateTalentPoolInput,
    actorUserId?: string
  ) {
    const existing = await this.repository.findByName(organizationId, input.name);
    if (existing) {
      throw AppError.conflict(
        ErrorCode.VALIDATION_ERROR,
        `Talent pool with name '${input.name}' already exists in this organization.`
      );
    }

    const pool = await this.repository.create(organizationId, input);

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'talent_pool.created',
      resource: 'talent_pools',
      resourceId: pool.id,
      newValue: { name: pool.name },
    });

    return pool;
  }

  public async getTalentPoolById(organizationId: string, id: string) {
    const pool = await this.repository.findById(organizationId, id);
    if (!pool) {
      throw AppError.notFound(ErrorCode.TALENT_POOL_NOT_FOUND, `Talent pool with id '${id}' not found.`);
    }
    return pool;
  }

  public async addCandidate(
    organizationId: string,
    poolId: string,
    input: AddCandidateToPoolInput,
    actorUserId?: string
  ) {
    await this.getTalentPoolById(organizationId, poolId);
    await candidatesRepository.findById(organizationId, input.candidateId);

    const member = await this.repository.addMember(poolId, input);

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'talent_pool.candidate_added',
      resource: 'talent_pool_members',
      resourceId: member.id,
      newValue: { poolId, candidateId: input.candidateId },
    });

    return member;
  }

  public async removeCandidate(
    organizationId: string,
    poolId: string,
    candidateId: string,
    actorUserId?: string
  ) {
    await this.getTalentPoolById(organizationId, poolId);
    await this.repository.removeMember(poolId, candidateId);

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'talent_pool.candidate_removed',
      resource: 'talent_pool_members',
      resourceId: `${poolId}_${candidateId}`,
    });

    return { success: true };
  }

  public async listTalentPools(organizationId: string, query: TalentPoolFilterQuery) {
    return this.repository.findMany(organizationId, query);
  }
}

export const talentPoolsService = new TalentPoolsService();
