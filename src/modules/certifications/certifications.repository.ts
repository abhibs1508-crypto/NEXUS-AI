import { Certification, EmployeeCertification, Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import {
  CertificationFilterQuery,
  CreateCertificationDto,
  IssueEmployeeCertificationDto,
} from './certifications.types';

export class CertificationsRepository {
  public async createCertification(
    organizationId: string,
    data: CreateCertificationDto
  ): Promise<Certification> {
    const code = data.code || `CERT-${Date.now().toString(36).toUpperCase()}`;
    return prisma.certification.create({
      data: {
        organizationId,
        name: data.name,
        code,
        courseId: data.courseId,
        description: data.description,
        issuer: data.issuer ?? 'INTERNAL',
        type: data.type ?? 'INTERNAL',
        validityMonths: data.validityMonths ?? 12,
        passingScore: data.passingScore ?? 75.0,
        badgeUrl: data.badgeUrl,
      },
      include: {
        course: true,
      },
    });
  }

  public async findCertificationById(organizationId: string, id: string): Promise<Certification | null> {
    return prisma.certification.findFirst({
      where: { id, organizationId },
      include: {
        course: true,
        _count: { select: { employeeCertifications: true } },
      },
    });
  }

  public async findCertificationByCode(organizationId: string, code: string): Promise<Certification | null> {
    return prisma.certification.findUnique({
      where: {
        organizationId_code: {
          organizationId,
          code,
        },
      },
    });
  }

  public async listCertifications(
    organizationId: string,
    filters: CertificationFilterQuery
  ): Promise<{ certifications: Certification[]; total: number }> {
    const page = filters.page ?? 1;
    const limit = filters.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.CertificationWhereInput = {
      organizationId,
      ...(filters.issuer && { issuer: filters.issuer }),
      ...(filters.type && { type: filters.type }),
      ...(filters.search && {
        OR: [
          { name: { contains: filters.search } },
          { code: { contains: filters.search } },
          { description: { contains: filters.search } },
        ],
      }),
    };

    const [certifications, total] = await Promise.all([
      prisma.certification.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          course: true,
          _count: { select: { employeeCertifications: true } },
        },
      }),
      prisma.certification.count({ where }),
    ]);

    return { certifications, total };
  }

  public async issueEmployeeCertification(
    organizationId: string,
    data: IssueEmployeeCertificationDto,
    certificateNumber: string,
    issueDate: Date,
    expiryDate: Date,
    verifiedById?: string
  ): Promise<EmployeeCertification> {
    return prisma.employeeCertification.create({
      data: {
        organizationId,
        employeeId: data.employeeId,
        certificationId: data.certificationId,
        certificateNumber,
        issueDate,
        expiryDate,
        status: 'ACTIVE',
        verificationStatus: 'VERIFIED',
        verifiedById,
        verifiedAt: new Date(),
        credentialUrl: data.credentialUrl || `https://verify.nexus-ai.io/credentials/${certificateNumber}`,
      },
      include: {
        certification: true,
        employee: { include: { user: true } },
      },
    });
  }

  public async findEmployeeCertifications(
    organizationId: string,
    employeeId: string
  ): Promise<EmployeeCertification[]> {
    return prisma.employeeCertification.findMany({
      where: { organizationId, employeeId },
      include: {
        certification: true,
      },
      orderBy: { issueDate: 'desc' },
    });
  }

  public async findByCertificateNumber(certificateNumber: string): Promise<(EmployeeCertification & {
    certification: Certification;
    employee: {
      employeeCode: string;
      user: { firstName: string; lastName: string; email: string };
    };
  }) | null> {
    return prisma.employeeCertification.findUnique({
      where: { certificateNumber },
      include: {
        certification: true,
        employee: {
          select: {
            employeeCode: true,
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
      },
    });
  }

  public async updateEmployeeCertification(
    id: string,
    data: Partial<EmployeeCertification>
  ): Promise<EmployeeCertification> {
    return prisma.employeeCertification.update({
      where: { id },
      data: data as Prisma.EmployeeCertificationUpdateInput,
      include: {
        certification: true,
      },
    });
  }

  public async findExpiringCertifications(
    organizationId: string,
    horizonDays = 30
  ): Promise<EmployeeCertification[]> {
    const horizonDate = new Date(Date.now() + horizonDays * 86400000);
    return prisma.employeeCertification.findMany({
      where: {
        organizationId,
        status: { in: ['ACTIVE', 'EXPIRING_SOON'] },
        expiryDate: { lte: horizonDate },
      },
      include: {
        certification: true,
        employee: { include: { user: true } },
      },
      orderBy: { expiryDate: 'asc' },
    });
  }
}

export const certificationsRepository = new CertificationsRepository();
