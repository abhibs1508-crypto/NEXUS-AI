export interface ExpiryEvaluationResult {
  expiryDate: Date;
  daysRemaining: number;
  isExpired: boolean;
  alertTier?: 90 | 60 | 30 | 7 | 0;
  urgency: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'NONE';
  requiresNotification: boolean;
  notificationMessage?: string;
}

export interface DocumentExpiryItem {
  id: string;
  title: string;
  documentType: string;
  expiryDate?: Date | null;
  ownerId: string;
}

export class DocumentExpiryEngine {
  public static readonly ALERT_THRESHOLDS: readonly number[] = [90, 60, 30, 7];

  /**
   * Evaluate a document's expiry date against current time
   */
  public evaluateExpiry(expiryDate: Date, documentTitle: string = 'Document', now: Date = new Date()): ExpiryEvaluationResult {
    const diffMs = expiryDate.getTime() - now.getTime();
    const daysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    if (daysRemaining <= 0) {
      return {
        expiryDate,
        daysRemaining: Math.max(0, daysRemaining),
        isExpired: true,
        alertTier: 0,
        urgency: 'CRITICAL',
        requiresNotification: true,
        notificationMessage: `CRITICAL: "${documentTitle}" has EXPIRED as of ${expiryDate.toISOString().split('T')[0]}. Immediate renewal required.`,
      };
    }

    if (daysRemaining <= 7) {
      return {
        expiryDate,
        daysRemaining,
        isExpired: false,
        alertTier: 7,
        urgency: 'CRITICAL',
        requiresNotification: true,
        notificationMessage: `URGENT: "${documentTitle}" expires in ${daysRemaining} day(s) on ${expiryDate.toISOString().split('T')[0]}.`,
      };
    }

    if (daysRemaining <= 30) {
      return {
        expiryDate,
        daysRemaining,
        isExpired: false,
        alertTier: 30,
        urgency: 'HIGH',
        requiresNotification: true,
        notificationMessage: `WARNING: "${documentTitle}" expires in ${daysRemaining} days on ${expiryDate.toISOString().split('T')[0]}.`,
      };
    }

    if (daysRemaining <= 60) {
      return {
        expiryDate,
        daysRemaining,
        isExpired: false,
        alertTier: 60,
        urgency: 'MEDIUM',
        requiresNotification: true,
        notificationMessage: `NOTICE: "${documentTitle}" will expire in ${daysRemaining} days on ${expiryDate.toISOString().split('T')[0]}.`,
      };
    }

    if (daysRemaining <= 90) {
      return {
        expiryDate,
        daysRemaining,
        isExpired: false,
        alertTier: 90,
        urgency: 'LOW',
        requiresNotification: true,
        notificationMessage: `ADVISORY: "${documentTitle}" will expire in ${daysRemaining} days. Renewal preparation recommended.`,
      };
    }

    return {
      expiryDate,
      daysRemaining,
      isExpired: false,
      urgency: 'NONE',
      requiresNotification: false,
    };
  }

  /**
   * Filter and prioritize a batch of documents requiring expiry action
   */
  public analyzeBatchExpiry(documents: DocumentExpiryItem[], now: Date = new Date()): Array<{
    document: DocumentExpiryItem;
    evaluation: ExpiryEvaluationResult;
  }> {
    const results: Array<{ document: DocumentExpiryItem; evaluation: ExpiryEvaluationResult }> = [];

    for (const doc of documents) {
      if (!doc.expiryDate) continue;
      const evaluation = this.evaluateExpiry(new Date(doc.expiryDate), doc.title, now);
      if (evaluation.requiresNotification) {
        results.push({ document: doc, evaluation });
      }
    }

    // Sort by most urgent (fewest days remaining) first
    return results.sort((a, b) => a.evaluation.daysRemaining - b.evaluation.daysRemaining);
  }
}

export const documentExpiryEngine = new DocumentExpiryEngine();
