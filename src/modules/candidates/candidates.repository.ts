import { Prisma, PrismaClient } from '@prisma/client';
import { prisma as defaultPrisma } from '../../config/database';
import {
  CandidateFilterQuery,
  CreateCandidateInput,
  CreateCommunicationTemplateInput,
  SendCandidateMessageInput,
  UpdateCandidateInput,
} from './candidates.types';

export class CandidatesRepository {
  constructor(private readonly prisma: PrismaClient = defaultPrisma) {}

  public async create(organizationId: string, input: CreateCandidateInput) {
    return this.prisma.candidate.create({
      data: {
        organizationId,
        firstName: input.firstName,
        lastName: input.lastName,
        email: input.email.toLowerCase(),
        phone: input.phone,
        headline: input.headline,
        summary: input.summary,
        resumeUrl: input.resumeUrl,
        portfolioUrl: input.portfolioUrl,
        linkedInUrl: input.linkedInUrl,
        githubUrl: input.githubUrl,
        currentCompany: input.currentCompany,
        currentTitle: input.currentTitle,
        experienceYears: input.experienceYears,
        skills: input.skills ? (input.skills as Prisma.InputJsonValue) : undefined,
        source: input.source ?? 'CAREER_PORTAL',
        referredById: input.referredById,
        tags: input.tags ? (input.tags as Prisma.InputJsonValue) : undefined,
        status: 'NEW',
      },
    });
  }

  public async findByEmail(organizationId: string, email: string) {
    return this.prisma.candidate.findUnique({
      where: {
        organizationId_email: {
          organizationId,
          email: email.toLowerCase(),
        },
      },
    });
  }

  public async findById(organizationId: string, id: string) {
    return this.prisma.candidate.findFirst({
      where: { id, organizationId },
      include: {
        referredBy: {
          select: {
            id: true,
            employeeCode: true,
            user: { select: { firstName: true, lastName: true } },
          },
        },
        convertedEmployee: {
          select: { id: true, employeeCode: true, status: true },
        },
        applications: {
          select: {
            id: true,
            applicationNumber: true,
            currentStage: true,
            status: true,
            appliedAt: true,
            requisition: { select: { id: true, title: true, requisitionNumber: true } },
          },
        },
        poolMemberships: {
          select: {
            pool: { select: { id: true, name: true } },
            addedAt: true,
          },
        },
      },
    });
  }

  public async update(_organizationId: string, id: string, input: UpdateCandidateInput) {
    return this.prisma.candidate.update({
      where: { id },
      data: {
        ...(input.firstName && { firstName: input.firstName }),
        ...(input.lastName && { lastName: input.lastName }),
        ...(input.phone !== undefined && { phone: input.phone }),
        ...(input.headline !== undefined && { headline: input.headline }),
        ...(input.summary !== undefined && { summary: input.summary }),
        ...(input.resumeUrl !== undefined && { resumeUrl: input.resumeUrl }),
        ...(input.portfolioUrl !== undefined && { portfolioUrl: input.portfolioUrl }),
        ...(input.linkedInUrl !== undefined && { linkedInUrl: input.linkedInUrl }),
        ...(input.githubUrl !== undefined && { githubUrl: input.githubUrl }),
        ...(input.currentCompany !== undefined && { currentCompany: input.currentCompany }),
        ...(input.currentTitle !== undefined && { currentTitle: input.currentTitle }),
        ...(input.experienceYears !== undefined && { experienceYears: input.experienceYears }),
        ...(input.skills && { skills: input.skills as Prisma.InputJsonValue }),
        ...(input.status && { status: input.status }),
        ...(input.tags && { tags: input.tags as Prisma.InputJsonValue }),
        ...(input.matchScore !== undefined && { matchScore: input.matchScore }),
        ...(input.isBlacklisted !== undefined && { isBlacklisted: input.isBlacklisted }),
      },
    });
  }

  public async findMany(organizationId: string, query: CandidateFilterQuery) {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 20));
    const skip = (page - 1) * limit;

    const where: Prisma.CandidateWhereInput = {
      organizationId,
      ...(query.status && { status: query.status }),
      ...(query.source && { source: query.source }),
      ...(query.isBlacklisted !== undefined && { isBlacklisted: query.isBlacklisted }),
      ...(query.search && {
        OR: [
          { firstName: { contains: query.search } },
          { lastName: { contains: query.search } },
          { email: { contains: query.search } },
          { currentCompany: { contains: query.search } },
          { currentTitle: { contains: query.search } },
        ],
      }),
    };

    const [total, items] = await Promise.all([
      this.prisma.candidate.count({ where }),
      this.prisma.candidate.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          applications: {
            select: { id: true, applicationNumber: true, currentStage: true },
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

  // Activity Timeline
  public async addActivity(
    organizationId: string,
    candidateId: string,
    action: string,
    actorId?: string,
    actorName?: string,
    actorRole?: string,
    details?: string,
    metadata?: Record<string, unknown>
  ) {
    return this.prisma.candidateActivity.create({
      data: {
        organizationId,
        candidateId,
        action,
        actorId,
        actorName,
        actorRole,
        details,
        metadata: metadata ? (metadata as Prisma.InputJsonValue) : undefined,
      },
    });
  }

  public async getTimeline(organizationId: string, candidateId: string) {
    return this.prisma.candidateActivity.findMany({
      where: { organizationId, candidateId },
      orderBy: { createdAt: 'desc' },
      include: {
        actor: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });
  }

  // Communication Center
  public async sendMessage(
    organizationId: string,
    candidateId: string,
    senderId: string | undefined,
    input: SendCandidateMessageInput
  ) {
    const candidate = await this.prisma.candidate.findUnique({
      where: { id: candidateId },
      select: { email: true, phone: true },
    });

    const recipient =
      input.channel === 'EMAIL' ? candidate?.email ?? '' : candidate?.phone ?? candidate?.email ?? '';

    const [message, log] = await Promise.all([
      this.prisma.candidateMessage.create({
        data: {
          organizationId,
          candidateId,
          senderId,
          channel: input.channel,
          type: input.type ?? 'GENERAL',
          subject: input.subject,
          body: input.body,
          status: 'SENT',
        },
      }),
      this.prisma.communicationLog.create({
        data: {
          organizationId,
          candidateId,
          templateId: input.templateId,
          channel: input.channel,
          recipient,
          status: 'DELIVERED',
        },
      }),
    ]);

    return { message, log };
  }

  public async getCandidateMessages(organizationId: string, candidateId: string) {
    return this.prisma.candidateMessage.findMany({
      where: { organizationId, candidateId },
      orderBy: { sentAt: 'desc' },
      include: {
        sender: { select: { id: true, firstName: true, lastName: true } },
      },
    });
  }

  public async createTemplate(
    organizationId: string,
    input: CreateCommunicationTemplateInput
  ) {
    return this.prisma.communicationTemplate.create({
      data: {
        organizationId,
        name: input.name,
        code: input.code,
        channel: input.channel,
        type: input.type,
        subject: input.subject,
        bodyTemplate: input.bodyTemplate,
        variables: input.variables ? (input.variables as Prisma.InputJsonValue) : undefined,
      },
    });
  }

  public async listTemplates(organizationId: string) {
    return this.prisma.communicationTemplate.findMany({
      where: { organizationId },
      orderBy: { name: 'asc' },
    });
  }
}

export const candidatesRepository = new CandidatesRepository();
