import {
  CertificationIssuer,
  CertificationType,
} from '@prisma/client';

export interface CreateCertificationDto {
  name: string;
  code?: string;
  courseId?: string;
  description?: string;
  issuer?: CertificationIssuer;
  type?: CertificationType;
  validityMonths?: number;
  passingScore?: number;
  badgeUrl?: string;
}

export interface IssueEmployeeCertificationDto {
  certificationId: string;
  employeeId: string;
  certificateNumber?: string;
  issueDate?: string;
  expiryDate?: string;
  credentialUrl?: string;
}

export interface VerifyCertificateDto {
  certificateNumber: string;
}

export interface CertificationFilterQuery {
  issuer?: CertificationIssuer;
  type?: CertificationType;
  search?: string;
  page?: number;
  limit?: number;
}
