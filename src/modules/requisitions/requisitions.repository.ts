import { Prisma, PrismaClient } from '@prisma/client';
import { prisma as defaultPrisma } from '../../config/database';
import {
  CreateRequisitionInput,
  RequisitionFilterQuery,
  UpdateRequisitionInput,
} from './requisitions.types';

export class RequisitionsRepository {
  constructor(private readonly prisma: PrismaClient = defaultPrisma) {}

  public async generateRequisitionNumber(organizationId: string): Promise<string> {
    const count = await this.prisma.jobRequisition.count({
      where: { organizationId },
    });
    const year = new Date().getFullYear();
    return `REQ-${year}-${String(count + 1).padStart(4, '0')}`;
  }

  public async create(organizationId: string, requisitionNumber: string, input: CreateRequisitionInput) {
    return this.prisma.jobRequisition.create({
      data: {
        organizationId,
        requisitionNumber,
        title: input.title,
        departmentId: input.departmentId,
        designationId: input.designationId,
        hiringManagerId: input.hiringManagerId,
        headcount: input.headcount ?? 1,
        employmentType: input.employmentType ?? 'FULL_TIME',
        workplaceType: input.workplaceType ?? 'ON_SITE',
        minSalary: input.minSalary,
        maxSalary: input.maxSalary,
        currency: input.currency ?? 'USD',
        targetStartDate: input.targetStartDate ? new Date(input.targetStartDate) : undefined,
        jobDescription: input.jobDescription,
        skillsRequired: input.skillsRequired ? (input.skillsRequired as Prisma.InputJsonValue) : undefined,
        status: 'DRAFT',
      },
      include: {
        department: { select: { id: true, name: true } },
        designation: { select: { id: true, title: true } },
        hiringManager: {
          select: {
            id: true,
            employeeCode: true,
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
      },
    });
  }

  public async findById(organizationId: string, id: string) {
    return this.prisma.jobRequisition.findFirst({
      where: { id, organizationId },
      include: {
        department: { select: { id: true, name: true } },
        designation: { select: { id: true, title: true } },
        hiringManager: {
          select: {
            id: true,
            employeeCode: true,
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
        approvedBy: {
          select: {
            id: true,
            employeeCode: true,
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
        jobPostings: {
          select: { id: true, postingCode: true, title: true, status: true, isPublished: true },
        },
        _count: {
          select: { applications: true, jobPostings: true },
        },
      },
    });
  }

  public async update(_organizationId: string, id: string, input: UpdateRequisitionInput) {
    return this.prisma.jobRequisition.update({
      where: { id },
      data: {
        ...(input.title && { title: input.title }),
        ...(input.departmentId && { departmentId: input.departmentId }),
        ...(input.designationId !== undefined && { designationId: input.designationId }),
        ...(input.hiringManagerId && { hiringManagerId: input.hiringManagerId }),
        ...(input.headcount !== undefined && { headcount: input.headcount }),
        ...(input.employmentType && { employmentType: input.employmentType }),
        ...(input.workplaceType && { workplaceType: input.workplaceType }),
        ...(input.minSalary !== undefined && { minSalary: input.minSalary }),
        ...(input.maxSalary !== undefined && { maxSalary: input.maxSalary }),
        ...(input.currency && { currency: input.currency }),
        ...(input.status && { status: input.status }),
        ...(input.rejectionReason !== undefined && { rejectionReason: input.rejectionReason }),
        ...(input.targetStartDate && { targetStartDate: new Date(input.targetStartDate) }),
        ...(input.jobDescription !== undefined && { jobDescription: input.jobDescription }),
        ...(input.skillsRequired && { skillsRequired: input.skillsRequired as Prisma.InputJsonValue }),
      },
      include: {
        department: { select: { id: true, name: true } },
        designation: { select: { id: true, title: true } },
      },
    });
  }

  public async approve(
    _organizationId: string,
    id: string,
    approved: boolean,
    approvedById: string,
    rejectionReason?: string
  ) {
    return this.prisma.jobRequisition.update({
      where: { id },
      data: {
        status: approved ? 'APPROVED' : 'REJECTED',
        approvedById: approved ? approvedById : null,
        approvedAt: approved ? new Date() : null,
        rejectionReason: approved ? null : rejectionReason,
      },
    });
  }

  public async findMany(organizationId: string, query: RequisitionFilterQuery) {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 20));
    const skip = (page - 1) * limit;

    const where: Prisma.JobRequisitionWhereInput = {
      organizationId,
      ...(query.status && { status: query.status }),
      ...(query.departmentId && { departmentId: query.departmentId }),
      ...(query.hiringManagerId && { hiringManagerId: query.hiringManagerId }),
      ...(query.search && {
        OR: [
          { title: { contains: query.search } },
          { requisitionNumber: { contains: query.search } },
        ],
      }),
    };

    const [total, items] = await Promise.all([
      this.prisma.jobRequisition.count({ where }),
      this.prisma.jobRequisition.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          department: { select: { id: true, name: true } },
          designation: { select: { id: true, title: true } },
          hiringManager: {
            select: {
              id: true,
              employeeCode: true,
              user: { select: { firstName: true, lastName: true } },
            },
          },
          _count: {
            select: { applications: true, jobPostings: true },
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

export const requisitionsRepository = new RequisitionsRepository();
