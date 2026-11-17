import { CompanyFeedPost, FeedComment, Prisma, SocialReactionType } from '@prisma/client';
import { prisma } from '../../config/database';
import { CreateFeedCommentDto, CreateFeedPostDto, ListFeedPostsQuery } from './company-feed.types';

export class CompanyFeedRepository {
  public async createPost(
    organizationId: string,
    authorId: string,
    data: CreateFeedPostDto
  ): Promise<CompanyFeedPost> {
    return prisma.companyFeedPost.create({
      data: {
        organizationId,
        authorId,
        content: data.content,
        feedType: data.feedType || 'PUBLIC',
        departmentId: data.departmentId,
        groupId: data.groupId,
        isPinned: data.isPinned || false,
        mediaUrls: data.mediaUrls ? (data.mediaUrls as unknown as Prisma.InputJsonValue) : Prisma.JsonNull,
        tags: data.tags ? (data.tags as unknown as Prisma.InputJsonValue) : Prisma.JsonNull,
        mentions: data.mentionedUserIds && data.mentionedUserIds.length > 0 ? {
          create: data.mentionedUserIds.map((userId) => ({
            mentionedUserId: userId,
          })),
        } : undefined,
      },
      include: {
        comments: { take: 5, orderBy: { createdAt: 'desc' } },
        reactions: true,
        mentions: true,
      },
    });
  }

  public async findPostById(organizationId: string, id: string): Promise<any> {
    return prisma.companyFeedPost.findFirst({
      where: { id, organizationId },
      include: {
        comments: { orderBy: { createdAt: 'asc' } },
        reactions: true,
        mentions: true,
      },
    });
  }

  public async findPosts(
    organizationId: string,
    query: ListFeedPostsQuery
  ): Promise<{ items: any[]; total: number }> {
    const where: Prisma.CompanyFeedPostWhereInput = {
      organizationId,
      ...(query.feedType ? { feedType: query.feedType } : {}),
      ...(query.departmentId ? { departmentId: query.departmentId } : {}),
      ...(query.groupId ? { groupId: query.groupId } : {}),
      ...(query.isPinned !== undefined ? { isPinned: query.isPinned } : {}),
    };

    const page = query.page && query.page > 0 ? query.page : 1;
    const limit = query.limit && query.limit > 0 ? query.limit : 20;
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      prisma.companyFeedPost.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
        include: {
          comments: { take: 3, orderBy: { createdAt: 'desc' } },
          reactions: true,
          mentions: true,
        },
      }),
      prisma.companyFeedPost.count({ where }),
    ]);

    return { items, total };
  }

  public async addComment(
    postId: string,
    authorId: string,
    data: CreateFeedCommentDto
  ): Promise<FeedComment> {
    const [comment] = await prisma.$transaction([
      prisma.feedComment.create({
        data: {
          postId,
          authorId,
          content: data.content,
          parentId: data.parentId,
        },
      }),
      prisma.companyFeedPost.update({
        where: { id: postId },
        data: { commentCount: { increment: 1 } },
      }),
    ]);
    return comment;
  }

  public async toggleReaction(
    postId: string,
    userId: string,
    reactionType: SocialReactionType
  ): Promise<{ added: boolean; reactionType: SocialReactionType }> {
    const existing = await prisma.feedReaction.findFirst({
      where: { postId, userId, reactionType },
    });

    if (existing) {
      await prisma.$transaction([
        prisma.feedReaction.delete({ where: { id: existing.id } }),
        prisma.companyFeedPost.update({
          where: { id: postId },
          data: { likeCount: { decrement: 1 } },
        }),
      ]);
      return { added: false, reactionType };
    }

    await prisma.$transaction([
      prisma.feedReaction.create({
        data: { postId, userId, reactionType },
      }),
      prisma.companyFeedPost.update({
        where: { id: postId },
        data: { likeCount: { increment: 1 } },
      }),
    ]);
    return { added: true, reactionType };
  }

  public async deletePost(id: string): Promise<void> {
    await prisma.companyFeedPost.delete({ where: { id } });
  }
}

export const companyFeedRepository = new CompanyFeedRepository();
