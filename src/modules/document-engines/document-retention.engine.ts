import { DocumentType, RetentionAction } from '@prisma/client';

export interface RetentionPolicyInput {
  documentType: DocumentType;
  creationDate: Date;
  retentionYears: number;
  actionOnExpiry: RetentionAction;
  isLegalHold: boolean;
}

export interface RetentionEvaluationResult {
  retentionUntil: Date;
  isExpired: boolean;
  isLegalHoldActive: boolean;
  canArchive: boolean;
  canPurge: boolean;
  recommendedAction: RetentionAction;
  daysRemaining: number;
  status: 'ACTIVE' | 'ON_HOLD' | 'ACTION_REQUIRED' | 'COMPLIANT';
}

export interface OrganizationRetentionSummary {
  totalDocuments: number;
  activeDocuments: number;
  legalHoldDocuments: number;
  retentionExpiredDocuments: number;
  complianceRate: number;
}

export class DocumentRetentionEngine {
  /**
   * Calculate the retention expiry date based on creation date and retention years
   */
  public calculateRetentionDate(creationDate: Date, retentionYears: number): Date {
    const until = new Date(creationDate);
    until.setFullYear(until.getFullYear() + Math.max(1, retentionYears));
    return until;
  }

  /**
   * Evaluate retention status for a document
   */
  public evaluateRetention(input: RetentionPolicyInput, now: Date = new Date()): RetentionEvaluationResult {
    const retentionUntil = this.calculateRetentionDate(input.creationDate, input.retentionYears);
    const diffMs = retentionUntil.getTime() - now.getTime();
    const daysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    const isExpired = daysRemaining <= 0;

    // If legal hold is active, it strictly overrides any purge or archive actions
    if (input.isLegalHold) {
      return {
        retentionUntil,
        isExpired,
        isLegalHoldActive: true,
        canArchive: false,
        canPurge: false,
        recommendedAction: RetentionAction.LEGAL_HOLD,
        daysRemaining,
        status: 'ON_HOLD',
      };
    }

    if (isExpired) {
      const canArchive = input.actionOnExpiry === RetentionAction.AUTO_ARCHIVE;
      const canPurge = input.actionOnExpiry === RetentionAction.AUTO_PURGE;

      return {
        retentionUntil,
        isExpired: true,
        isLegalHoldActive: false,
        canArchive,
        canPurge,
        recommendedAction: input.actionOnExpiry,
        daysRemaining: 0,
        status: 'ACTION_REQUIRED',
      };
    }

    return {
      retentionUntil,
      isExpired: false,
      isLegalHoldActive: false,
      canArchive: false,
      canPurge: false,
      recommendedAction: RetentionAction.RETAIN,
      daysRemaining,
      status: 'ACTIVE',
    };
  }

  /**
   * Compute organizational retention compliance rate
   */
  public computeRetentionCompliance(
    documents: Array<{
      retentionUntil?: Date | null;
      isLegalHold: boolean;
      isArchived: boolean;
      isPurged: boolean;
    }>,
    now: Date = new Date()
  ): OrganizationRetentionSummary {
    const total = documents.length;
    if (total === 0) {
      return {
        totalDocuments: 0,
        activeDocuments: 0,
        legalHoldDocuments: 0,
        retentionExpiredDocuments: 0,
        complianceRate: 100.0,
      };
    }

    let legalHoldCount = 0;
    let expiredNonCompliantCount = 0;
    let activeCount = 0;

    for (const doc of documents) {
      if (doc.isLegalHold) {
        legalHoldCount++;
        continue;
      }

      if (doc.retentionUntil && doc.retentionUntil.getTime() <= now.getTime()) {
        // Document passed retention date. If neither archived nor purged, it's non-compliant
        if (!doc.isArchived && !doc.isPurged) {
          expiredNonCompliantCount++;
        }
      } else {
        activeCount++;
      }
    }

    const compliantCount = total - expiredNonCompliantCount;
    const complianceRate = Number(((compliantCount / total) * 100).toFixed(1));

    return {
      totalDocuments: total,
      activeDocuments: activeCount,
      legalHoldDocuments: legalHoldCount,
      retentionExpiredDocuments: expiredNonCompliantCount,
      complianceRate,
    };
  }
}

export const documentRetentionEngine = new DocumentRetentionEngine();
