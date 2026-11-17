import { Prisma, PrismaClient } from '@prisma/client';
import { prisma as defaultPrisma } from '../../config/database';
import {
  CreateJobPostingInput,
  JobPostingFilterQuery,
  UpdateJobPostingInput,
} from './job-postings.types';

export class JobPostingsRepository {
  constructor(private readonly prisma: PrismaClient = defaultPrisma) {}

  public async generatePostingCode(organizationId: string): Promise<string> {
    const count = await this.prisma.jobPosting.count({
      where: { organizationId },
    });
    const year = new Date().getFullYear();
    return `JOB-${year}-${String(count + 1).padStart(4, '0')}`;
  }

  public async create(
    organizationId: string,
    postingCode: string,
    slug: string,
    input: CreateJobPostingInput
  ) {
    return this.prisma.jobPosting.create({
      data: {
        organizationId,
        requisitionId: input.requisitionId,
        postingCode,
        title: input.title,
        slug,
        description: input.description,
        requirements: input.requirements,
        benefits: input.benefits,
        location: input.location,
        workplaceType: input.workplaceType ?? 'ON_SITE',
        employmentType: input.employmentType ?? 'FULL_TIME',
        isInternalOnly: input.isInternalOnly ?? false,
        status: 'DRAFT',
        isPublished: false,
        expiresAt: input.expiresAt ? new Date(input.expiresAt) : undefined,
      },
      include: {
        requisition: {
          select: {
            id: true,
            requisitionNumber: true,
            department: { select: { id: true, name: true } },
          },
        },
      },
    });
  }

  public async findById(organizationId: string, id: string) {
    return this.prisma.jobPosting.findFirst({
      where: { id, organizationId },
      include: {
        requisition: {
          select: {
            id: true,
            requisitionNumber: true,
            status: true,
            minSalary: true,
            maxSalary: true,
            currency: true,
            department: { select: { id: true, name: true } },
            designation: { select: { id: true, title: true } },
          },
        },
        _count: {
          select: { applications: true, referrals: true },
        },
      },
    });
  }

  public async update(_organizationId: string, id: string, input: UpdateJobPostingInput) {
    return this.prisma.jobPosting.update({
      where: { id },
      data: {
        ...(input.title && { title: input.title }),
        ...(input.description && { description: input.description }),
        ...(input.requirements !== undefined && { requirements: input.requirements }),
        ...(input.benefits !== undefined && { benefits: input.benefits }),
        ...(input.location !== undefined && { location: input.location }),
        ...(input.workplaceType && { workplaceType: input.workplaceType }),
        ...(input.employmentType && { employmentType: input.employmentType }),
        ...(input.status && { status: input.status }),
        ...(input.isPublished !== undefined && { isPublished: input.isPublished }),
        ...(input.isInternalOnly !== undefined && { isInternalOnly: input.isInternalOnly }),
        ...(input.expiresAt && { expiresAt: new Date(input.expiresAt) }),
      },
      include: {
        requisition: { select: { id: true, requisitionNumber: true } },
      },
    });
  }

  public async publish(_organizationId: string, id: string, publish: boolean) {
    return this.prisma.jobPosting.update({
      where: { id },
      data: {
        isPublished: publish,
        status: publish ? 'PUBLISHED' : 'PAUSED',
        publishedAt: publish ? new Date() : undefined,
      },
    });
  }

  public async incrementViews(id: string) {
    return this.prisma.jobPosting.update({
      where: { id },
      data: { viewsCount: { increment: 1 } },
    });
  }

  public async findMany(organizationId: string, query: JobPostingFilterQuery) {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 20));
    const skip = (page - 1) * limit;

    const where: Prisma.JobPostingWhereInput = {
      organizationId,
      ...(query.status && { status: query.status }),
      ...(query.isPublished !== undefined && { isPublished: query.isPublished }),
      ...(query.isInternalOnly !== undefined && { isInternalOnly: query.isInternalOnly }),
      ...(query.search && {
        OR: [
          { title: { contains: query.search } },
          { postingCode: { contains: query.search } },
          { location: { contains: query.search } },
        ],
      }),
    };

    const [total, items] = await Promise.all([
      this.prisma.jobPosting.count({ where }),
      this.prisma.jobPosting.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          requisition: {
            select: {
              id: true,
              requisitionNumber: true,
              department: { select: { id: true, name: true } },
            },
          },
          _count: {
            select: { applications: true, referrals: true },
          },
        },
      }),
    ]);

    return {
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}

export const jobPostingsRepository = new JobPostingsRepository();
