import { PrismaClient } from '@prisma/client';
import { prisma as defaultPrisma } from '../../config/database';
import {
  CreateInternalPostingInput,
  RecordCareerMoveInput,
  SubmitInternalApplicationInput,
} from './internal-mobility.types';

export class InternalMobilityRepository {
  constructor(private readonly prisma: PrismaClient = defaultPrisma) {}

  public async createInternalPosting(organizationId: string, input: CreateInternalPostingInput) {
    return this.prisma.internalJobPosting.create({
      data: {
        organizationId,
        jobPostingId: input.jobPostingId,
        minTenureMonths: input.minTenureMonths ?? 6,
        minPerformanceRating: input.minPerformanceRating ?? 3.0,
        requiresManagerApproval: input.requiresManagerApproval ?? true,
      },
      include: {
        jobPosting: {
          select: {
            id: true,
            postingCode: true,
            title: true,
            requisition: { select: { department: { select: { name: true } } } },
          },
        },
      },
    });
  }

  public async findInternalPostingById(organizationId: string, id: string) {
    return this.prisma.internalJobPosting.findFirst({
      where: { id, organizationId },
      include: { jobPosting: true },
    });
  }

  public async listInternalPostings(organizationId: string) {
    return this.prisma.internalJobPosting.findMany({
      where: { organizationId, isActive: true },
      include: {
        jobPosting: {
          select: {
            id: true,
            postingCode: true,
            title: true,
            workplaceType: true,
            location: true,
            requisition: { select: { minSalary: true, maxSalary: true, currency: true } },
          },
        },
        _count: { select: { internalApplications: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  public async createInternalApplication(
    organizationId: string,
    employeeId: string,
    input: SubmitInternalApplicationInput
  ) {
    return this.prisma.internalApplication.create({
      data: {
        organizationId,
        internalPostingId: input.internalPostingId,
        employeeId,
        coverLetter: input.coverLetter,
        status: 'SUBMITTED',
      },
      include: {
        internalPosting: { include: { jobPosting: true } },
        employee: {
          select: {
            id: true,
            employeeCode: true,
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
      },
    });
  }

  public async findInternalApplicationById(organizationId: string, id: string) {
    return this.prisma.internalApplication.findFirst({
      where: { id, organizationId },
      include: {
        internalPosting: { include: { jobPosting: true } },
        employee: {
          select: {
            id: true,
            employeeCode: true,
            managerId: true,
            joiningDate: true,
            user: { select: { firstName: true, lastName: true } },
          },
        },
      },
    });
  }

  public async recordManagerApproval(id: string, approved: boolean, notes?: string) {
    return this.prisma.internalApplication.update({
      where: { id },
      data: {
        currentManagerApproved: approved,
        managerApprovalNotes: notes,
        status: approved ? 'MANAGER_APPROVED' : 'REJECTED',
      },
    });
  }

  public async recordCareerMove(organizationId: string, input: RecordCareerMoveInput) {
    return this.prisma.$transaction(async (tx) => {
      const move = await tx.careerMove.create({
        data: {
          organizationId,
          employeeId: input.employeeId,
          moveType: input.moveType,
          fromDepartmentId: input.fromDepartmentId,
          toDepartmentId: input.toDepartmentId,
          fromDesignationId: input.fromDesignationId,
          toDesignationId: input.toDesignationId,
          effectiveDate: new Date(input.effectiveDate),
          notes: input.notes,
        },
        include: {
          toDepartment: { select: { name: true } },
          toDesignation: { select: { title: true } },
        },
      });

      // Update employee record with new department and designation
      await tx.employee.update({
        where: { id: input.employeeId },
        data: {
          departmentId: input.toDepartmentId,
          designationId: input.toDesignationId,
        },
      });

      return move;
    });
  }

  public async listCareerMoves(organizationId: string, employeeId?: string) {
    return this.prisma.careerMove.findMany({
      where: {
        organizationId,
        ...(employeeId && { employeeId }),
      },
      orderBy: { effectiveDate: 'desc' },
      include: {
        employee: {
          select: {
            id: true,
            employeeCode: true,
            user: { select: { firstName: true, lastName: true } },
          },
        },
        fromDepartment: { select: { id: true, name: true } },
        toDepartment: { select: { id: true, name: true } },
        fromDesignation: { select: { id: true, title: true } },
        toDesignation: { select: { id: true, title: true } },
      },
    });
  }
}

export const internalMobilityRepository = new InternalMobilityRepository();
