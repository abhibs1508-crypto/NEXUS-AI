import { OfferApproverRole, OfferStatus, Prisma, PrismaClient } from '@prisma/client';
import { prisma as defaultPrisma } from '../../config/database';
import { CreateOfferInput, OfferFilterQuery } from './offers.types';

export class OffersRepository {
  constructor(private readonly prisma: PrismaClient = defaultPrisma) {}

  public async generateOfferNumber(organizationId: string): Promise<string> {
    const count = await this.prisma.jobOffer.count({
      where: { organizationId },
    });
    const year = new Date().getFullYear();
    return `OFR-${year}-${String(count + 1).padStart(4, '0')}`;
  }

  public async create(
    organizationId: string,
    offerNumber: string,
    totalCompensation: number,
    acceptanceProbability: number,
    input: CreateOfferInput,
    approvers: Array<{ approverRole: OfferApproverRole; approverId: string; approvalOrder: number }>
  ) {
    return this.prisma.jobOffer.create({
      data: {
        organizationId,
        applicationId: input.applicationId,
        offerNumber,
        baseSalary: input.baseSalary,
        variableBonus: input.variableBonus ?? 0,
        signingBonus: input.signingBonus ?? 0,
        stockOptions: input.stockOptions ?? 0,
        totalCompensation,
        currency: input.currency ?? 'USD',
        designationTitle: input.designationTitle,
        targetJoiningDate: new Date(input.targetJoiningDate),
        expiryDate: new Date(input.expiryDate),
        status: 'PENDING_APPROVAL',
        offerLetterUrl: input.offerLetterUrl,
        acceptanceProbability,
        approvals: {
          create: approvers.map((a) => ({
            approverRole: a.approverRole,
            approverId: a.approverId,
            approvalOrder: a.approvalOrder,
            status: 'PENDING',
          })),
        },
      },
      include: {
        approvals: {
          include: {
            approver: {
              select: {
                id: true,
                employeeCode: true,
                user: { select: { firstName: true, lastName: true, email: true } },
              },
            },
          },
          orderBy: { approvalOrder: 'asc' },
        },
        application: {
          include: {
            candidate: true,
            requisition: true,
          },
        },
      },
    });
  }

  public async findById(organizationId: string, id: string) {
    return this.prisma.jobOffer.findFirst({
      where: { id, organizationId },
      include: {
        approvals: {
          include: {
            approver: {
              select: {
                id: true,
                employeeCode: true,
                user: { select: { firstName: true, lastName: true, email: true } },
              },
            },
          },
          orderBy: { approvalOrder: 'asc' },
        },
        application: {
          include: {
            candidate: true,
            requisition: {
              include: { department: true, designation: true },
            },
          },
        },
      },
    });
  }

  public async findByApplicationId(organizationId: string, applicationId: string) {
    return this.prisma.jobOffer.findFirst({
      where: { applicationId, organizationId },
    });
  }

  public async recordApprovalAction(
    offerId: string,
    approverId: string,
    status: 'APPROVED' | 'REJECTED',
    comments?: string
  ) {
    return this.prisma.offerApproval.updateMany({
      where: { offerId, approverId, status: 'PENDING' },
      data: {
        status,
        comments,
        actionDate: new Date(),
      },
    });
  }

  public async updateOfferStatus(
    id: string,
    status: OfferStatus,
    candidateComments?: string,
    rescindReason?: string
  ) {
    return this.prisma.jobOffer.update({
      where: { id },
      data: {
        status,
        ...(candidateComments !== undefined && { candidateComments }),
        ...(rescindReason !== undefined && { rescindReason }),
      },
    });
  }

  public async findMany(organizationId: string, query: OfferFilterQuery) {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 20));
    const skip = (page - 1) * limit;

    const where: Prisma.JobOfferWhereInput = {
      organizationId,
      ...(query.status && { status: query.status }),
      ...(query.applicationId && { applicationId: query.applicationId }),
    };

    const [total, items] = await Promise.all([
      this.prisma.jobOffer.count({ where }),
      this.prisma.jobOffer.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          application: {
            select: {
              applicationNumber: true,
              candidate: { select: { firstName: true, lastName: true, email: true } },
              requisition: { select: { requisitionNumber: true, title: true } },
            },
          },
          approvals: {
            select: { approverRole: true, status: true, approvalOrder: true },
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

export const offersRepository = new OffersRepository();
