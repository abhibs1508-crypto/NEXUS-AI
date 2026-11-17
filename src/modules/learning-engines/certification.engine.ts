import crypto from 'crypto';

export interface CertificationEvaluationInput {
  examScore: number;
  passingScore: number;
  validityMonths: number;
  issueDate?: Date;
}

export interface CertificationIssuanceResult {
  passed: boolean;
  score: number;
  passingScore: number;
  certificateNumber: string;
  issueDate: Date;
  expiryDate: Date;
  verificationToken: string;
  status: 'ACTIVE' | 'EXPIRING_SOON' | 'EXPIRED';
}

export interface ExpiryCheckResult {
  status: 'ACTIVE' | 'EXPIRING_SOON' | 'EXPIRED' | 'REVOKED';
  daysRemaining: number;
  isExpired: boolean;
  isEligibleForRenewal: boolean;
}

export class CertificationEngine {
  /**
   * Generates formatted certificate number: CERT-NEXUS-[CODE]-[RANDOM]
   */
  public generateCertificateNumber(prefix = 'NEXUS'): string {
    const timestamp = Date.now().toString(36).toUpperCase();
    const randomHex = crypto.randomBytes(3).toString('hex').toUpperCase();
    return `CERT-${prefix}-${timestamp}-${randomHex}`;
  }

  /**
   * Evaluates test result and issues certification with expiry dates and verification token.
   */
  public issueCertificate(
    input: CertificationEvaluationInput,
    employeeCode: string
  ): CertificationIssuanceResult {
    const passed = input.examScore >= input.passingScore;
    const issueDate = input.issueDate ?? new Date();
    const expiryDate = new Date(issueDate);
    expiryDate.setMonth(expiryDate.getMonth() + input.validityMonths);

    const certificateNumber = this.generateCertificateNumber(employeeCode);
    const verificationToken = crypto
      .createHash('sha256')
      .update(`${certificateNumber}:${employeeCode}:${issueDate.toISOString()}`)
      .digest('hex');

    const status = this.checkExpiry(expiryDate).status as 'ACTIVE' | 'EXPIRING_SOON' | 'EXPIRED';

    return {
      passed,
      score: input.examScore,
      passingScore: input.passingScore,
      certificateNumber,
      issueDate,
      expiryDate,
      verificationToken,
      status,
    };
  }

  /**
   * Evaluates current status based on expiry date.
   */
  public checkExpiry(expiryDate: Date, currentDate = new Date()): ExpiryCheckResult {
    const diffMs = expiryDate.getTime() - currentDate.getTime();
    const daysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    if (daysRemaining <= 0) {
      return {
        status: 'EXPIRED',
        daysRemaining: 0,
        isExpired: true,
        isEligibleForRenewal: true,
      };
    }

    if (daysRemaining <= 30) {
      return {
        status: 'EXPIRING_SOON',
        daysRemaining,
        isExpired: false,
        isEligibleForRenewal: true,
      };
    }

    return {
      status: 'ACTIVE',
      daysRemaining,
      isExpired: false,
      isEligibleForRenewal: daysRemaining <= 60,
    };
  }

  /**
   * Validates integrity of certificate verification hash.
   */
  public verifyCertificate(
    certificateNumber: string,
    employeeCode: string,
    issueDate: Date,
    providedToken: string
  ): boolean {
    const expectedToken = crypto
      .createHash('sha256')
      .update(`${certificateNumber}:${employeeCode}:${issueDate.toISOString()}`)
      .digest('hex');
    return expectedToken === providedToken;
  }
}

export const certificationEngine = new CertificationEngine();
