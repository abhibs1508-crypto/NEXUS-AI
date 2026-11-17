import { Community, CommunityComment, CommunityMember, CommunityPost } from '@prisma/client';
import { BadRequestError, NotFoundError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { communityEngagementEngine } from '../employee-experience-engines/community-engagement.engine';
import { communitiesRepository, CommunitiesRepository } from './communities.repository';
import { CreateCommunityCommentDto, CreateCommunityDto, CreateCommunityPostDto, ListCommunitiesQuery } from './communities.types';

export class CommunitiesService {
  constructor(private readonly repository: CommunitiesRepository = communitiesRepository) {}

  public async createCommunity(
    organizationId: string,
    creatorId: string,
    dto: CreateCommunityDto
  ): Promise<Community> {
    const community = await this.repository.createCommunity(organizationId, creatorId, dto);

    await auditService.record({
      organizationId,
      userId: creatorId,
      action: 'COMMUNITY_CREATED',
      resource: 'Community',
      resourceId: community.id,
      newValue: { name: community.name, type: community.communityType },
    });

    return community;
  }

  public async getCommunityById(organizationId: string, id: string): Promise<any> {
    const community = await this.repository.findCommunityById(organizationId, id);
    if (!community) {
      throw new NotFoundError('Community not found', ErrorCode.COMMUNITY_NOT_FOUND);
    }
    return community;
  }

  public async listCommunities(
    organizationId: string,
    query: ListCommunitiesQuery
  ): Promise<{ items: any[]; total: number }> {
    return this.repository.findCommunities(organizationId, query);
  }

  public async joinCommunity(
    organizationId: string,
    communityId: string,
    userId: string
  ): Promise<CommunityMember> {
    await this.getCommunityById(organizationId, communityId);
    const isAlready = await this.repository.isMember(communityId, userId);
    if (isAlready) {
      throw new BadRequestError('Already a member of this community', ErrorCode.COMMUNITY_ALREADY_MEMBER);
    }

    const member = await this.repository.joinCommunity(communityId, userId);

    await auditService.record({
      organizationId,
      userId,
      action: 'COMMUNITY_JOINED',
      resource: 'CommunityMember',
      resourceId: member.id,
      newValue: { communityId },
    });

    return member;
  }

  public async leaveCommunity(
    organizationId: string,
    communityId: string,
    userId: string
  ): Promise<{ left: boolean }> {
    await this.getCommunityById(organizationId, communityId);
    await this.repository.leaveCommunity(communityId, userId);
    return { left: true };
  }

  public async createPost(
    organizationId: string,
    communityId: string,
    authorId: string,
    dto: CreateCommunityPostDto
  ): Promise<CommunityPost> {
    const community = await this.getCommunityById(organizationId, communityId);
    if (community.isPrivate) {
      const isMember = await this.repository.isMember(communityId, authorId);
      if (!isMember) {
        throw new BadRequestError('You must be a member to post in this private community');
      }
    }

    return this.repository.createPost(communityId, authorId, dto);
  }

  public async addComment(
    organizationId: string,
    communityId: string,
    postId: string,
    authorId: string,
    dto: CreateCommunityCommentDto
  ): Promise<CommunityComment> {
    await this.getCommunityById(organizationId, communityId);
    return this.repository.addComment(postId, authorId, dto);
  }

  public async getHealthAnalytics(organizationId: string, communityId: string): Promise<any> {
    const community = await this.getCommunityById(organizationId, communityId);

    const health = communityEngagementEngine.evaluateCommunityHealth({
      memberCount: community.memberCount,
      postsLast30Days: community.postCount,
      commentsLast30Days: (community.posts || []).reduce((acc: number, p: any) => acc + p.commentCount, 0),
      activeMembersCount: community.memberCount,
    });

    return {
      communityId: community.id,
      name: community.name,
      health,
    };
  }
}

export const communitiesService = new CommunitiesService();
