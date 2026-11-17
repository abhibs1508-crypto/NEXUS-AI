import { DocumentClassification, DocumentType } from '@prisma/client';

export interface ClassificationRecommendation {
  recommendedClassification: DocumentClassification;
  confidence: number;
  reasons: string[];
  detectedPiiTypes: string[];
}

export class DocumentClassificationEngine {
  /**
   * Determine default classification based on DocumentType
   */
  public getDefaultClassification(type: DocumentType): DocumentClassification {
    switch (type) {
      case DocumentType.POLICY:
        return DocumentClassification.INTERNAL;
      case DocumentType.EMPLOYEE_DOCUMENT:
      case DocumentType.RECRUITMENT_DOCUMENT:
      case DocumentType.PERFORMANCE_DOCUMENT:
        return DocumentClassification.CONFIDENTIAL;
      case DocumentType.PAYROLL_DOCUMENT:
      case DocumentType.CONTRACT:
      case DocumentType.LEGAL_DOCUMENT:
        return DocumentClassification.RESTRICTED;
      case DocumentType.TRAINING_DOCUMENT:
      case DocumentType.CERTIFICATION_DOCUMENT:
      case DocumentType.COMPLIANCE_DOCUMENT:
      default:
        return DocumentClassification.INTERNAL;
    }
  }

  /**
   * Scan metadata or textual hints to recommend security classification
   */
  public analyzeClassification(
    documentType: DocumentType,
    title: string,
    metadata: Record<string, unknown> = {}
  ): ClassificationRecommendation {
    const reasons: string[] = [];
    const detectedPiiTypes: string[] = [];
    let classification = this.getDefaultClassification(documentType);
    let confidence = 0.85;

    const lowerTitle = title.toLowerCase();
    const metaStr = JSON.stringify(metadata).toLowerCase();

    // Check for high-sensitivity keywords
    if (
      lowerTitle.includes('aadhaar') ||
      lowerTitle.includes('pan card') ||
      lowerTitle.includes('passport') ||
      metaStr.includes('aadhaar') ||
      metaStr.includes('ssn')
    ) {
      detectedPiiTypes.push('GOVERNMENT_ID');
      classification = DocumentClassification.CONFIDENTIAL;
      reasons.push('Contains Government ID or Citizen Identity Information');
      confidence = 0.95;
    }

    if (
      lowerTitle.includes('salary') ||
      lowerTitle.includes('payslip') ||
      lowerTitle.includes('ctc') ||
      lowerTitle.includes('compensation') ||
      metaStr.includes('salary')
    ) {
      detectedPiiTypes.push('FINANCIAL_COMPENSATION');
      classification = DocumentClassification.RESTRICTED;
      reasons.push('Contains confidential employee compensation data');
      confidence = 0.98;
    }

    if (
      lowerTitle.includes('nda') ||
      lowerTitle.includes('contract') ||
      lowerTitle.includes('settlement') ||
      lowerTitle.includes('ip transfer')
    ) {
      classification = DocumentClassification.RESTRICTED;
      reasons.push('Contains legally binding contract or intellectual property covenants');
      confidence = 0.95;
    }

    if (lowerTitle.includes('handbook') || lowerTitle.includes('public policy') || lowerTitle.includes('press release')) {
      classification = DocumentClassification.PUBLIC;
      reasons.push('General public or company-wide public publication');
      confidence = 0.9;
    }

    if (reasons.length === 0) {
      reasons.push(`Classified as ${classification} by standard ${documentType} baseline governance`);
    }

    return {
      recommendedClassification: classification,
      confidence,
      reasons,
      detectedPiiTypes,
    };
  }

  /**
   * Verify if a user with given roles can view a classified document
   */
  public canUserAccessClassification(
    classification: DocumentClassification,
    userRoles: string[],
    isOwner: boolean = false
  ): boolean {
    if (isOwner) return true;
    if (userRoles.includes('ORGANIZATION_OWNER') || userRoles.includes('SUPER_ADMIN') || userRoles.includes('ADMIN')) {
      return true;
    }

    switch (classification) {
      case DocumentClassification.PUBLIC:
        return true;
      case DocumentClassification.INTERNAL:
        return userRoles.length > 0;
      case DocumentClassification.CONFIDENTIAL:
        return (
          userRoles.includes('HR_MANAGER') ||
          userRoles.includes('FINANCE_MANAGER') ||
          userRoles.includes('PROJECT_MANAGER') ||
          userRoles.includes('RECRUITER')
        );
      case DocumentClassification.RESTRICTED:
        return userRoles.includes('HR_MANAGER') || userRoles.includes('FINANCE_MANAGER');
      default:
        return false;
    }
  }
}

export const documentClassificationEngine = new DocumentClassificationEngine();
