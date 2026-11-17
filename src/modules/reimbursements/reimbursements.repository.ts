import { Employee, Prisma, Reimbursement } from '@prisma/client';
import { prisma } from '../../config/database';

export type ReimbursementWithEmployee = Reimbursement & {
  employee: Employee & {
    user: {
      firstName: string;
      lastName: string;
    };
    department: { name: string } | null;
  };
};

const reimbursementInclude = {
  employee: {
    include: {
      user: {
        select: {
          firstName: true,
          lastName: true,
        },
      },
      department: { select: { name: true } },
    },
  },
} satisfies Prisma.ReimbursementInclude;

export class ReimbursementsRepository {
  public async findEmployeeByUserId(
    userId: string,
    organizationId: string
  ): Promise<Employee | null> {
    return prisma.employee.findFirst({
      where: { userId, organizationId },
    });
  }

  public async findEmployeeById(
    employeeId: string,
    organizationId: string
  ): Promise<Employee | null> {
    return prisma.employee.findFirst({
      where: { id: employeeId, organizationId },
    });
  }

  public async findByIdAndOrganization(
    id: string,
    organizationId: string
  ): Promise<ReimbursementWithEmployee | null> {
    return prisma.reimbursement.findFirst({
      where: { id, organizationId },
      include: reimbursementInclude,
    });
  }

  public async findAllByOrganization(params: {
    organizationId: string;
    page: number;
    limit: number;
    employeeId?: string;
    status?: string;
    category?: string;
  }): Promise<{ items: ReimbursementWithEmployee[]; total: number }> {
    const where: Prisma.ReimbursementWhereInput = {
      organizationId: params.organizationId,
      ...(params.employeeId ? { employeeId: params.employeeId } : {}),
      ...(params.status ? { status: params.status } : {}),
      ...(params.category ? { category: { contains: params.category } } : {}),
    };

    const skip = (params.page - 1) * params.limit;

    const [items, total] = await prisma.$transaction([
      prisma.reimbursement.findMany({
        where,
        include: reimbursementInclude,
        orderBy: { createdAt: 'desc' },
        skip,
        take: params.limit,
      }),
      prisma.reimbursement.count({ where }),
    ]);

    return { items, total };
  }

  public async create(data: {
    organizationId: string;
    employeeId: string;
    title: string;
    category: string;
    amount: number;
    receiptUrl?: string | null;
    reason?: string | null;
  }): Promise<ReimbursementWithEmployee> {
    return prisma.reimbursement.create({
      data: {
        organizationId: data.organizationId,
        employeeId: data.employeeId,
        title: data.title,
        category: data.category,
        amount: data.amount,
        receiptUrl: data.receiptUrl ?? null,
        reason: data.reason ?? null,
        status: 'PENDING',
      },
      include: reimbursementInclude,
    });
  }

  public async updateStatus(
    id: string,
    data: {
      status: string;
      approvedById: string;
      reviewComment?: string | null;
      reviewedAt: Date;
    }
  ): Promise<ReimbursementWithEmployee> {
    return prisma.reimbursement.update({
      where: { id },
      data,
      include: reimbursementInclude,
    });
  }
}

export const reimbursementsRepository = new ReimbursementsRepository();
