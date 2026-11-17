import { Prisma, ResourceAllocation } from '@prisma/client';
import { prisma } from '../../config/database';
import { CreateResourceAllocationInput, ListAllocationsQuery } from './resources.types';

export class ResourcesRepository {
  public async createAllocation(data: CreateResourceAllocationInput): Promise<ResourceAllocation> {
    return prisma.resourceAllocation.create({
      data: {
        employeeId: data.employeeId,
        projectId: data.projectId,
        allocationPercentage: data.allocationPercentage,
        allocationType: data.allocationType ?? 'BILLABLE',
        startDate: new Date(data.startDate),
        endDate: data.endDate ? new Date(data.endDate) : null,
      },
      include: {
        employee: {
          select: {
            id: true,
            employeeCode: true,
            user: { select: { firstName: true, lastName: true, email: true } },
            department: { select: { id: true, name: true } },
            designation: { select: { id: true, title: true } },
          },
        },
        project: {
          select: { id: true, name: true, code: true, status: true },
        },
      },
    });
  }

  public async findById(organizationId: string, id: string) {
    return prisma.resourceAllocation.findFirst({
      where: {
        id,
        project: { organizationId },
      },
      include: {
        employee: {
          select: {
            id: true,
            employeeCode: true,
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
        project: {
          select: { id: true, name: true, code: true, organizationId: true },
        },
      },
    });
  }

  public async delete(id: string): Promise<ResourceAllocation> {
    return prisma.resourceAllocation.delete({
      where: { id },
    });
  }

  public async listAllocations(organizationId: string, query: ListAllocationsQuery) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;
    const now = new Date();

    const where: Prisma.ResourceAllocationWhereInput = {
      project: { organizationId },
      ...(query.employeeId ? { employeeId: query.employeeId } : {}),
      ...(query.projectId ? { projectId: query.projectId } : {}),
      ...(query.allocationType ? { allocationType: query.allocationType } : {}),
      ...(query.activeOnly
        ? {
            startDate: { lte: now },
            OR: [{ endDate: null }, { endDate: { gte: now } }],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.resourceAllocation.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          employee: {
            select: {
              id: true,
              employeeCode: true,
              user: { select: { firstName: true, lastName: true, email: true } },
              department: { select: { id: true, name: true } },
              designation: { select: { id: true, title: true } },
            },
          },
          project: {
            select: { id: true, name: true, code: true, status: true },
          },
        },
      }),
      prisma.resourceAllocation.count({ where }),
    ]);

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) || 1 };
  }

  public async getActiveEmployeeAllocationSum(employeeId: string, targetStartDate: Date): Promise<number> {
    const activeAllocations = await prisma.resourceAllocation.findMany({
      where: {
        employeeId,
        startDate: { lte: targetStartDate },
        OR: [{ endDate: null }, { endDate: { gte: targetStartDate } }],
      },
      select: { allocationPercentage: true },
    });

    return activeAllocations.reduce((sum, a) => sum + a.allocationPercentage, 0);
  }

  public async getEmployeesCapacityData(organizationId: string, departmentId?: string) {
    return prisma.employee.findMany({
      where: {
        organizationId,
        status: 'ACTIVE',
        ...(departmentId ? { departmentId } : {}),
      },
      include: {
        user: { select: { firstName: true, lastName: true, email: true } },
        department: { select: { id: true, name: true } },
        designation: { select: { id: true, title: true } },
        resourceAllocations: {
          include: {
            project: { select: { id: true, name: true, code: true } },
          },
        },
        employeeSalaries: {
          where: { isActive: true },
          select: { annualCTC: true, monthlyGross: true },
          take: 1,
        },
        skills: true,
        talentProfile: true,
      },
      orderBy: { employeeCode: 'asc' },
    });
  }
}

export const resourcesRepository = new ResourcesRepository();
