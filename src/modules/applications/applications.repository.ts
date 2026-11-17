import { ApplicationStageType, Prisma, PrismaClient } from '@prisma/client';
import { prisma as defaultPrisma } from '../../config/database';
import { ApplicationFilterQuery, CreateApplicationInput } from './applications.types';

export class ApplicationsRepository {
  constructor(private readonly prisma: PrismaClient = defaultPrisma) {}

  public async generateApplicationNumber(organizationId: string): Promise<string> {
    const count = await this.prisma.application.count({
      where: { organizationId },
    });
    const year = new Date().getFullYear();
    return `APP-${year}-${String(count + 1).padStart(5, '0')}`;
  }

  public async findByCandidateAndRequisition(
    organizationId: string,
    candidateId: string,
    requisitionId: string
  ) {
    return this.prisma.application.findFirst({
      where: { organizationId, candidateId, requisitionId },
    });
  }

  public async create(
    organizationId: string,
    applicationNumber: string,
    matchScore: number,
    input: CreateApplicationInput
  ) {
    return this.prisma.application.create({
      data: {
        organizationId,
        candidateId: input.candidateId,
        requisitionId: input.requisitionId,
        jobPostingId: input.jobPostingId,
        applicationNumber,
        matchScore,
        rating: input.rating,
        currentStage: 'APPLIED',
        stageIndex: 1,
        status: 'ACTIVE',
        stages: {
          create: {
            stageType: 'APPLIED',
            stageName: 'Application Submitted',
            stageIndex: 1,
            status: 'COMPLETED',
            notes: 'Application received into ATS pipeline.',
          },
        },
      },
      include: {
        candidate: { select: { id: true, firstName: true, lastName: true, email: true } },
        requisition: { select: { id: true, requisitionNumber: true, title: true } },
        stages: true,
      },
    });
  }

  public async findById(organizationId: string, id: string) {
    return this.prisma.application.findFirst({
      where: { id, organizationId },
      include: {
        candidate: true,
        requisition: {
          include: {
            department: { select: { id: true, name: true } },
            designation: { select: { id: true, title: true } },
          },
        },
        jobPosting: { select: { id: true, postingCode: true, title: true } },
        stages: { orderBy: { enteredAt: 'asc' } },
        assessments: {
          include: { result: true },
        },
        interviews: {
          include: { feedbacks: true, panelMembers: { include: { employee: true } } },
        },
        jobOffer: {
          include: { approvals: true },
        },
      },
    });
  }

  public async advanceStage(
    _organizationId: string,
    id: string,
    stageType: ApplicationStageType,
    stageName: string,
    stageIndex: number,
    changedById?: string,
    notes?: string
  ) {
    return this.prisma.application.update({
      where: { id },
      data: {
        currentStage: stageType,
        stageIndex,
        lastActivityAt: new Date(),
        stages: {
          create: {
            stageType,
            stageName,
            stageIndex,
            status: 'IN_PROGRESS',
            notes,
            changedById,
          },
        },
      },
      include: { stages: { orderBy: { enteredAt: 'asc' } } },
    });
  }

  public async reject(_organizationId: string, id: string, rejectionReason: string, notes?: string) {
    return this.prisma.application.update({
      where: { id },
      data: {
        currentStage: 'REJECTED',
        status: 'REJECTED',
        rejectionReason,
        lastActivityAt: new Date(),
        stages: {
          create: {
            stageType: 'REJECTED',
            stageName: 'Rejected',
            stageIndex: 99,
            status: 'REJECTED',
            notes: notes ?? rejectionReason,
          },
        },
      },
    });
  }

  public async findMany(organizationId: string, query: ApplicationFilterQuery) {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 20));
    const skip = (page - 1) * limit;

    const where: Prisma.ApplicationWhereInput = {
      organizationId,
      ...(query.requisitionId && { requisitionId: query.requisitionId }),
      ...(query.candidateId && { candidateId: query.candidateId }),
      ...(query.stage && { currentStage: query.stage }),
      ...(query.status && { status: query.status }),
    };

    const [total, items] = await Promise.all([
      this.prisma.application.count({ where }),
      this.prisma.application.findMany({
        where,
        skip,
        take: limit,
        orderBy: { lastActivityAt: 'desc' },
        include: {
          candidate: { select: { id: true, firstName: true, lastName: true, email: true, currentCompany: true } },
          requisition: { select: { id: true, requisitionNumber: true, title: true } },
          _count: { select: { interviews: true, assessments: true } },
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

  public async getPipelineBoard(organizationId: string, requisitionId?: string) {
    const where: Prisma.ApplicationWhereInput = {
      organizationId,
      status: 'ACTIVE',
      ...(requisitionId && { requisitionId }),
    };

    const applications = await this.prisma.application.findMany({
      where,
      orderBy: { matchScore: 'desc' },
      include: {
        candidate: { select: { id: true, firstName: true, lastName: true, email: true, currentTitle: true } },
        requisition: { select: { id: true, requisitionNumber: true, title: true } },
      },
    });

    const pipeline: Record<ApplicationStageType, typeof applications> = {
      SOURCED: [],
      APPLIED: [],
      SCREENING: [],
      ASSESSMENT: [],
      INTERVIEW: [],
      OFFER: [],
      HIRED: [],
      REJECTED: [],
      WITHDRAWN: [],
    };

    for (const app of applications) {
      if (pipeline[app.currentStage]) {
        pipeline[app.currentStage].push(app);
      }
    }

    return pipeline;
  }
}

export const applicationsRepository = new ApplicationsRepository();
