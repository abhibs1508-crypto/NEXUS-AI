import {
  EmployeeAsset,
  EmployeeDocument,
  EmployeeSkill,
  SkillLevel,
  Prisma,
} from '@prisma/client';
import { prisma } from '../../config/database';

export type EmployeeWithRelations = Prisma.EmployeeGetPayload<{
  include: {
    user: {
      select: {
        id: true;
        email: true;
        firstName: true;
        lastName: true;
        status: true;
      };
    };
    department: {
      select: { id: true; name: true };
    };
    team: {
      select: { id: true; name: true };
    };
    designation: {
      select: { id: true; title: true; level: true };
    };
    manager: {
      select: {
        id: true;
        employeeCode: true;
        user: {
          select: { firstName: true; lastName: true };
        };
      };
    };
    skills: true;
    documents: true;
    assets: true;
    _count: {
      select: { directReports: true };
    };
  };
}>;

const employeeInclude = {
  user: {
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      status: true,
    },
  },
  department: {
    select: { id: true, name: true },
  },
  team: {
    select: { id: true, name: true },
  },
  designation: {
    select: { id: true, title: true, level: true },
  },
  manager: {
    select: {
      id: true,
      employeeCode: true,
      user: {
        select: { firstName: true, lastName: true },
      },
    },
  },
  skills: true,
  documents: true,
  assets: true,
  _count: {
    select: { directReports: true },
  },
} satisfies Prisma.EmployeeInclude;

export class EmployeesRepository {
  public async generateNextEmployeeCode(organizationId: string): Promise<string> {
    const latestEmployee = await prisma.employee.findFirst({
      where: { organizationId },
      orderBy: { employeeCode: 'desc' },
      select: { employeeCode: true },
    });

    if (!latestEmployee) {
      return 'EMP-000001';
    }

    const match = /^EMP-(\d+)$/.exec(latestEmployee.employeeCode);
    const nextNumber = match ? parseInt(match[1], 10) + 1 : 1;
    return `EMP-${String(nextNumber).padStart(6, '0')}`;
  }

  public async findAllByOrganization(params: {
    organizationId: string;
    page: number;
    limit: number;
    search?: string;
    name?: string;
    employeeCode?: string;
    departmentId?: string;
    teamId?: string;
    designationId?: string;
    managerId?: string;
    status?: string;
    employmentType?: string;
    sortBy: 'employeeCode' | 'joiningDate' | 'createdAt';
    sortOrder: 'asc' | 'desc';
  }): Promise<{ employees: EmployeeWithRelations[]; total: number }> {
    const andFilters: Prisma.EmployeeWhereInput[] = [
      { organizationId: params.organizationId },
    ];

    if (params.employeeCode) {
      andFilters.push({ employeeCode: { contains: params.employeeCode } });
    }
    if (params.departmentId) {
      andFilters.push({ departmentId: params.departmentId });
    }
    if (params.teamId) {
      andFilters.push({ teamId: params.teamId });
    }
    if (params.designationId) {
      andFilters.push({ designationId: params.designationId });
    }
    if (params.managerId) {
      andFilters.push({ managerId: params.managerId });
    }
    if (params.status) {
      andFilters.push({ status: params.status });
    }
    if (params.employmentType) {
      andFilters.push({ employmentType: params.employmentType });
    }

    if (params.name) {
      andFilters.push({
        user: {
          OR: [
            { firstName: { contains: params.name } },
            { lastName: { contains: params.name } },
            { email: { contains: params.name } },
          ],
        },
      });
    }

    if (params.search) {
      andFilters.push({
        OR: [
          { employeeCode: { contains: params.search } },
          { user: { firstName: { contains: params.search } } },
          { user: { lastName: { contains: params.search } } },
          { user: { email: { contains: params.search } } },
          { department: { name: { contains: params.search } } },
          { team: { name: { contains: params.search } } },
          { designation: { title: { contains: params.search } } },
        ],
      });
    }

    const where: Prisma.EmployeeWhereInput = { AND: andFilters };
    const skip = (params.page - 1) * params.limit;

    const [employees, total] = await prisma.$transaction([
      prisma.employee.findMany({
        where,
        include: employeeInclude,
        orderBy: { [params.sortBy]: params.sortOrder },
        skip,
        take: params.limit,
      }),
      prisma.employee.count({ where }),
    ]);

    return { employees, total };
  }

  public async findAllHierarchyNodesByOrganization(
    organizationId: string
  ): Promise<EmployeeWithRelations[]> {
    return prisma.employee.findMany({
      where: { organizationId },
      include: employeeInclude,
      orderBy: { employeeCode: 'asc' },
    });
  }

  public async findByIdAndOrganization(
    id: string,
    organizationId: string
  ): Promise<EmployeeWithRelations | null> {
    return prisma.employee.findFirst({
      where: { id, organizationId },
      include: employeeInclude,
    });
  }

  public async findByUserAndOrganization(
    userId: string,
    organizationId: string
  ): Promise<EmployeeWithRelations | null> {
    return prisma.employee.findFirst({
      where: { userId, organizationId },
      include: employeeInclude,
    });
  }

  public async findByUserId(userId: string): Promise<{ id: string } | null> {
    return prisma.employee.findUnique({
      where: { userId },
      select: { id: true },
    });
  }

  public async findUserInOrganization(
    userId: string,
    organizationId: string
  ): Promise<{ id: string } | null> {
    return prisma.user.findFirst({
      where: { id: userId, organizationId },
      select: { id: true },
    });
  }

  public async create(data: {
    organizationId: string;
    userId: string;
    employeeCode: string;
    departmentId?: string | null;
    teamId?: string | null;
    designationId?: string | null;
    managerId?: string | null;
    joiningDate: Date;
    employmentType: string;
    status: string;
  }): Promise<EmployeeWithRelations> {
    return prisma.employee.create({
      data: {
        organizationId: data.organizationId,
        userId: data.userId,
        employeeCode: data.employeeCode,
        departmentId: data.departmentId ?? null,
        teamId: data.teamId ?? null,
        designationId: data.designationId ?? null,
        managerId: data.managerId ?? null,
        joiningDate: data.joiningDate,
        employmentType: data.employmentType,
        status: data.status,
      },
      include: employeeInclude,
    });
  }

  public async update(
    id: string,
    data: {
      departmentId?: string | null;
      teamId?: string | null;
      designationId?: string | null;
      managerId?: string | null;
      joiningDate?: Date;
      employmentType?: string;
      status?: string;
    }
  ): Promise<EmployeeWithRelations> {
    return prisma.employee.update({
      where: { id },
      data,
      include: employeeInclude,
    });
  }

  public async delete(id: string): Promise<void> {
    await prisma.employee.delete({
      where: { id },
    });
  }

  // Employee Skills (Module 5)
  public async listSkills(employeeId: string): Promise<EmployeeSkill[]> {
    return prisma.employeeSkill.findMany({
      where: { employeeId },
      orderBy: { skillName: 'asc' },
    });
  }

  public async findSkillById(
    skillId: string,
    employeeId: string
  ): Promise<EmployeeSkill | null> {
    return prisma.employeeSkill.findFirst({
      where: { id: skillId, employeeId },
    });
  }

  public async findSkillByName(
    employeeId: string,
    skillName: string
  ): Promise<EmployeeSkill | null> {
    return prisma.employeeSkill.findUnique({
      where: {
        employeeId_skillName: {
          employeeId,
          skillName,
        },
      },
    });
  }

  public async createSkill(data: {
    employeeId: string;
    skillName: string;
    skillLevel: string;
    yearsOfExperience?: number;
  }): Promise<EmployeeSkill> {
    return prisma.employeeSkill.create({
      data: {
        employeeId: data.employeeId,
        skillName: data.skillName,
        skillLevel: (data.skillLevel as SkillLevel) || SkillLevel.INTERMEDIATE,
        yearsOfExperience: data.yearsOfExperience ?? 0,
      },
    });
  }

  public async updateSkill(
    skillId: string,
    data: { skillName?: string; skillLevel?: string; yearsOfExperience?: number }
  ): Promise<EmployeeSkill> {
    return prisma.employeeSkill.update({
      where: { id: skillId },
      data: {
        ...(data.skillName ? { skillName: data.skillName } : {}),
        ...(data.skillLevel ? { skillLevel: data.skillLevel as SkillLevel } : {}),
        ...(data.yearsOfExperience !== undefined ? { yearsOfExperience: data.yearsOfExperience } : {}),
      },
    });
  }

  public async deleteSkill(skillId: string): Promise<void> {
    await prisma.employeeSkill.delete({
      where: { id: skillId },
    });
  }

  // Employee Documents (Module 6)
  public async listDocuments(employeeId: string): Promise<EmployeeDocument[]> {
    return prisma.employeeDocument.findMany({
      where: { employeeId },
      orderBy: { uploadedAt: 'desc' },
    });
  }

  public async findDocumentById(
    documentId: string,
    employeeId: string
  ): Promise<EmployeeDocument | null> {
    return prisma.employeeDocument.findFirst({
      where: { id: documentId, employeeId },
    });
  }

  public async createDocument(data: {
    employeeId: string;
    documentType: string;
    fileUrl: string;
  }): Promise<EmployeeDocument> {
    return prisma.employeeDocument.create({
      data,
    });
  }

  public async deleteDocument(documentId: string): Promise<void> {
    await prisma.employeeDocument.delete({
      where: { id: documentId },
    });
  }

  // Employee Assets (Module 7)
  public async listAssets(employeeId: string): Promise<EmployeeAsset[]> {
    return prisma.employeeAsset.findMany({
      where: { employeeId },
      orderBy: { assignedDate: 'desc' },
    });
  }

  public async findAssetById(
    assetId: string,
    employeeId: string
  ): Promise<EmployeeAsset | null> {
    return prisma.employeeAsset.findFirst({
      where: { id: assetId, employeeId },
    });
  }

  public async createAsset(data: {
    employeeId: string;
    assetName: string;
    assetSerial: string;
    assignedDate: Date;
  }): Promise<EmployeeAsset> {
    return prisma.employeeAsset.create({
      data,
    });
  }

  public async updateAsset(
    assetId: string,
    data: {
      assetName?: string;
      assetSerial?: string;
      assignedDate?: Date;
    }
  ): Promise<EmployeeAsset> {
    return prisma.employeeAsset.update({
      where: { id: assetId },
      data,
    });
  }

  public async deleteAsset(assetId: string): Promise<void> {
    await prisma.employeeAsset.delete({
      where: { id: assetId },
    });
  }
}

export const employeesRepository = new EmployeesRepository();
