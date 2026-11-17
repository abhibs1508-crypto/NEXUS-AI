import { CompanyFeedPost, FeedComment, SocialReactionType } from '@prisma/client';
import { NotFoundError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { companyFeedRepository, CompanyFeedRepository } from './company-feed.repository';
import { CreateFeedCommentDto, CreateFeedPostDto, ListFeedPostsQuery } from './company-feed.types';

export class CompanyFeedService {
  constructor(private readonly repository: CompanyFeedRepository = companyFeedRepository) {}

  public async createPost(
    organizationId: string,
    authorId: string,
    dto: CreateFeedPostDto
  ): Promise<CompanyFeedPost> {
    const post = await this.repository.createPost(organizationId, authorId, dto);

    await auditService.record({
      organizationId,
      userId: authorId,
      action: 'POST_CREATED',
      resource: 'CompanyFeedPost',
      resourceId: post.id,
      newValue: { feedType: post.feedType },
    });

    return post;
  }

  public async getPostById(organizationId: string, id: string): Promise<CompanyFeedPost> {
    const post = await this.repository.findPostById(organizationId, id);
    if (!post) {
      throw new NotFoundError('Feed post not found', ErrorCode.FEED_POST_NOT_FOUND);
    }
    return post;
  }

  public async listPosts(
    organizationId: string,
    query: ListFeedPostsQuery
  ): Promise<{ items: CompanyFeedPost[]; total: number }> {
    return this.repository.findPosts(organizationId, query);
  }

  public async addComment(
    organizationId: string,
    postId: string,
    authorId: string,
    dto: CreateFeedCommentDto
  ): Promise<FeedComment> {
    await this.getPostById(organizationId, postId);
    return this.repository.addComment(postId, authorId, dto);
  }

  public async toggleReaction(
    organizationId: string,
    postId: string,
    userId: string,
    reactionType: SocialReactionType
  ): Promise<{ added: boolean; reactionType: SocialReactionType }> {
    await this.getPostById(organizationId, postId);
    return this.repository.toggleReaction(postId, userId, reactionType);
  }

  public async deletePost(organizationId: string, id: string, userId: string): Promise<void> {
    const existing = await this.getPostById(organizationId, id);
    await this.repository.deletePost(id);

    await auditService.record({
      organizationId,
      userId,
      action: 'POST_DELETED',
      resource: 'CompanyFeedPost',
      resourceId: id,
      oldValue: existing,
    });
  }
}

export const companyFeedService = new CompanyFeedService();
