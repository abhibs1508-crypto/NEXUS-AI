import { Certification, EmployeeCertification } from '@prisma/client';
import { prisma } from '../../config/database';
import { AppError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { certificationEngine } from '../learning-engines/certification.engine';
import { certificationsRepository } from './certifications.repository';
import {
  CertificationFilterQuery,
  CreateCertificationDto,
  IssueEmployeeCertificationDto,
} from './certifications.types';

export class CertificationsService {
  public async createCertification(
    organizationId: string,
    data: CreateCertificationDto,
    actorUserId: string
  ): Promise<Certification> {
    if (data.code) {
      const existing = await certificationsRepository.findCertificationByCode(organizationId, data.code);
      if (existing) {
        throw AppError.conflict(ErrorCode.CERTIFICATION_ALREADY_EXISTS, 'Certification code already exists');
      }
    }

    const certification = await certificationsRepository.createCertification(organizationId, data);
    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'CERTIFICATION_CREATED',
      resource: 'Certification',
      resourceId: certification.id,
      newValue: certification,
    });
    return certification;
  }

  public async getCertificationById(organizationId: string, id: string): Promise<Certification> {
    const certification = await certificationsRepository.findCertificationById(organizationId, id);
    if (!certification) {
      throw AppError.notFound(ErrorCode.CERTIFICATION_NOT_FOUND, 'Certification not found');
    }
    return certification;
  }

  public async listCertifications(
    organizationId: string,
    filters: CertificationFilterQuery
  ): Promise<{ certifications: Certification[]; total: number }> {
    return certificationsRepository.listCertifications(organizationId, filters);
  }

  public async issueCertification(
    organizationId: string,
    data: IssueEmployeeCertificationDto,
    actorUserId: string
  ): Promise<EmployeeCertification> {
    const cert = await certificationsRepository.findCertificationById(organizationId, data.certificationId);
    if (!cert) {
      throw AppError.notFound(ErrorCode.CERTIFICATION_NOT_FOUND, 'Certification not found');
    }

    const employee = await prisma.employee.findUnique({
      where: { id: data.employeeId },
    });
    if (!employee || employee.organizationId !== organizationId) {
      throw AppError.notFound(ErrorCode.EMPLOYEE_NOT_FOUND, 'Employee not found');
    }

    const issueDate = data.issueDate ? new Date(data.issueDate) : new Date();
    const expiryDate = data.expiryDate
      ? new Date(data.expiryDate)
      : new Date(new Date(issueDate).setMonth(issueDate.getMonth() + cert.validityMonths));

    const certNumber = data.certificateNumber || certificationEngine.generateCertificateNumber(employee.employeeCode);

    const issued = await certificationsRepository.issueEmployeeCertification(
      organizationId,
      data,
      certNumber,
      issueDate,
      expiryDate,
      actorUserId
    );

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'EMPLOYEE_CERTIFICATION_ISSUED',
      resource: 'EmployeeCertification',
      resourceId: issued.id,
      newValue: issued,
    });

    return issued;
  }

  public async getMyCertifications(organizationId: string, employeeId: string): Promise<EmployeeCertification[]> {
    return certificationsRepository.findEmployeeCertifications(organizationId, employeeId);
  }

  public async verifyCertificate(certificateNumber: string): Promise<Record<string, unknown>> {
    const cert = await certificationsRepository.findByCertificateNumber(certificateNumber);
    if (!cert) {
      throw AppError.notFound(ErrorCode.EMPLOYEE_CERTIFICATION_NOT_FOUND, 'Invalid certificate number or not found');
    }

    const expiryCheck = cert.expiryDate
      ? certificationEngine.checkExpiry(cert.expiryDate)
      : { isExpired: false, status: 'ACTIVE' };

    return {
      certificateNumber: cert.certificateNumber,
      certificationName: cert.certification.name,
      issuer: cert.certification.issuer,
      holderName: `${cert.employee.user.firstName} ${cert.employee.user.lastName}`,
      holderEmployeeCode: cert.employee.employeeCode,
      issueDate: cert.issueDate,
      expiryDate: cert.expiryDate,
      status: expiryCheck.status,
      verificationStatus: cert.verificationStatus,
      isValid: !expiryCheck.isExpired && cert.verificationStatus === 'VERIFIED',
    };
  }

  public async renewCertification(
    organizationId: string,
    employeeCertId: string,
    actorUserId: string
  ): Promise<EmployeeCertification> {
    const existing = await prisma.employeeCertification.findUnique({
      where: { id: employeeCertId },
      include: { certification: true, employee: true },
    });

    if (!existing || existing.organizationId !== organizationId) {
      throw AppError.notFound(ErrorCode.EMPLOYEE_CERTIFICATION_NOT_FOUND, 'Employee certification record not found');
    }

    const expiryDate = new Date();
    expiryDate.setMonth(expiryDate.getMonth() + existing.certification.validityMonths);

    const renewed = await certificationsRepository.updateEmployeeCertification(employeeCertId, {
      status: 'ACTIVE',
      issueDate: new Date(),
      expiryDate,
    });

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'EMPLOYEE_CERTIFICATION_RENEWED',
      resource: 'EmployeeCertification',
      resourceId: employeeCertId,
      newValue: renewed,
    });

    return renewed;
  }

  public async getExpiringSoon(organizationId: string): Promise<EmployeeCertification[]> {
    return certificationsRepository.findExpiringCertifications(organizationId, 30);
  }
}

export const certificationsService = new CertificationsService();
