import { Community, CommunityComment, CommunityMember, CommunityPost, Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { CreateCommunityCommentDto, CreateCommunityDto, CreateCommunityPostDto, ListCommunitiesQuery } from './communities.types';

export class CommunitiesRepository {
  public async createCommunity(
    organizationId: string,
    creatorId: string,
    data: CreateCommunityDto
  ): Promise<Community> {
    return prisma.$transaction(async (tx) => {
      const community = await tx.community.create({
        data: {
          organizationId,
          creatorId,
          name: data.name,
          slug: data.slug,
          description: data.description,
          communityType: data.communityType || 'INTEREST',
          isPrivate: data.isPrivate || false,
          avatarUrl: data.avatarUrl,
          memberCount: 1,
        },
      });

      // Creator is initial ADMIN
      await tx.communityMember.create({
        data: {
          communityId: community.id,
          userId: creatorId,
          role: 'ADMIN',
        },
      });

      return community;
    });
  }

  public async findCommunityById(organizationId: string, id: string): Promise<any> {
    return prisma.community.findFirst({
      where: { id, organizationId },
      include: {
        members: { take: 10 },
        posts: { take: 10, orderBy: { createdAt: 'desc' } },
      },
    });
  }

  public async findCommunities(
    organizationId: string,
    query: ListCommunitiesQuery
  ): Promise<{ items: any[]; total: number }> {
    const where: Prisma.CommunityWhereInput = {
      organizationId,
      ...(query.communityType ? { communityType: query.communityType } : {}),
      ...(query.isPrivate !== undefined ? { isPrivate: query.isPrivate } : {}),
    };

    const page = query.page && query.page > 0 ? query.page : 1;
    const limit = query.limit && query.limit > 0 ? query.limit : 20;
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      prisma.community.findMany({
        where,
        skip,
        take: limit,
        orderBy: { memberCount: 'desc' },
      }),
      prisma.community.count({ where }),
    ]);

    return { items, total };
  }

  public async joinCommunity(communityId: string, userId: string): Promise<CommunityMember> {
    return prisma.$transaction(async (tx) => {
      const member = await tx.communityMember.create({
        data: {
          communityId,
          userId,
          role: 'MEMBER',
        },
      });

      await tx.community.update({
        where: { id: communityId },
        data: { memberCount: { increment: 1 } },
      });

      return member;
    });
  }

  public async leaveCommunity(communityId: string, userId: string): Promise<void> {
    await prisma.$transaction([
      prisma.communityMember.deleteMany({
        where: { communityId, userId },
      }),
      prisma.community.update({
        where: { id: communityId },
        data: { memberCount: { decrement: 1 } },
      }),
    ]);
  }

  public async createPost(
    communityId: string,
    authorId: string,
    data: CreateCommunityPostDto
  ): Promise<CommunityPost> {
    return prisma.$transaction(async (tx) => {
      const post = await tx.communityPost.create({
        data: {
          communityId,
          authorId,
          title: data.title,
          content: data.content,
          isPinned: data.isPinned || false,
        },
      });

      await tx.community.update({
        where: { id: communityId },
        data: { postCount: { increment: 1 } },
      });

      return post;
    });
  }

  public async addComment(
    postId: string,
    authorId: string,
    data: CreateCommunityCommentDto
  ): Promise<CommunityComment> {
    return prisma.$transaction(async (tx) => {
      const comment = await tx.communityComment.create({
        data: {
          postId,
          authorId,
          content: data.content,
        },
      });

      await tx.communityPost.update({
        where: { id: postId },
        data: { commentCount: { increment: 1 } },
      });

      return comment;
    });
  }

  public async isMember(communityId: string, userId: string): Promise<boolean> {
    const count = await prisma.communityMember.count({
      where: { communityId, userId },
    });
    return count > 0;
  }
}

export const communitiesRepository = new CommunitiesRepository();
