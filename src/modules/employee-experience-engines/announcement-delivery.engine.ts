import { AnnouncementPriority, AnnouncementStatus } from '@prisma/client';

export interface TargetAudienceFilter {
  targetScope: string; // 'ALL' | 'DEPARTMENT' | 'LOCATION' | 'SPECIFIC'
  targetIds?: string[];
  userDepartmentId?: string;
  userLocation?: string;
  userId: string;
}

export interface AnnouncementEligibilityInput {
  status: AnnouncementStatus;
  scheduledAt?: Date | null;
  expiresAt?: Date | null;
  now?: Date;
}

export class AnnouncementDeliveryEngine {
  /**
   * Determine if announcement is currently active and eligible to be displayed
   */
  public isAnnouncementActive(input: AnnouncementEligibilityInput): boolean {
    if (input.status !== AnnouncementStatus.PUBLISHED) {
      return false;
    }

    const current = input.now || new Date();

    if (input.scheduledAt && new Date(input.scheduledAt) > current) {
      return false; // Scheduled for the future
    }

    if (input.expiresAt && new Date(input.expiresAt) <= current) {
      return false; // Expired
    }

    return true;
  }

  /**
   * Check whether a given user falls into the announcement target audience
   */
  public isUserInAudience(filter: TargetAudienceFilter): boolean {
    if (filter.targetScope === 'ALL') {
      return true;
    }

    if (filter.targetScope === 'DEPARTMENT' && filter.userDepartmentId) {
      return filter.targetIds?.includes(filter.userDepartmentId) ?? false;
    }

    if (filter.targetScope === 'LOCATION' && filter.userLocation) {
      return filter.targetIds?.includes(filter.userLocation) ?? false;
    }

    if (filter.targetScope === 'SPECIFIC') {
      return filter.targetIds?.includes(filter.userId) ?? false;
    }

    return false;
  }

  /**
   * Determine priority level flags
   */
  public getPriorityAttributes(priority: AnnouncementPriority): {
    requiresUrgentBanner: boolean;
    requiresModalPopup: boolean;
    autoNotifyAllChannels: boolean;
  } {
    switch (priority) {
      case AnnouncementPriority.CRITICAL:
        return {
          requiresUrgentBanner: true,
          requiresModalPopup: true,
          autoNotifyAllChannels: true,
        };
      case AnnouncementPriority.HIGH:
        return {
          requiresUrgentBanner: true,
          requiresModalPopup: false,
          autoNotifyAllChannels: true,
        };
      case AnnouncementPriority.NORMAL:
      case AnnouncementPriority.LOW:
      default:
        return {
          requiresUrgentBanner: false,
          requiresModalPopup: false,
          autoNotifyAllChannels: false,
        };
    }
  }

  /**
   * Calculate read and acknowledgement compliance rates
   */
  public calculateComplianceRates(
    targetAudienceSize: number,
    readCount: number,
    acknowledgementCount: number
  ): {
    readRatePercentage: number;
    acknowledgementRatePercentage: number;
    pendingAcknowledgements: number;
  } {
    if (targetAudienceSize <= 0) {
      return {
        readRatePercentage: 100,
        acknowledgementRatePercentage: 100,
        pendingAcknowledgements: 0,
      };
    }

    const readRatePercentage = Math.min(
      100,
      Math.round((readCount / targetAudienceSize) * 1000) / 10
    );

    const acknowledgementRatePercentage = Math.min(
      100,
      Math.round((acknowledgementCount / targetAudienceSize) * 1000) / 10
    );

    const pendingAcknowledgements = Math.max(0, targetAudienceSize - acknowledgementCount);

    return {
      readRatePercentage,
      acknowledgementRatePercentage,
      pendingAcknowledgements,
    };
  }
}

export const announcementDeliveryEngine = new AnnouncementDeliveryEngine();
