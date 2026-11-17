export interface ExperienceNotification {
  recipientId: string;
  type:
    | 'ANNOUNCEMENT'
    | 'RECOGNITION'
    | 'SURVEY_REMINDER'
    | 'EVENT_INVITATION'
    | 'COMMUNITY_ALERT'
    | 'REWARD_REDEMPTION';
  title: string;
  body: string;
  actionUrl?: string;
  metadata?: Record<string, unknown>;
}

export class EmployeeExperienceNotificationEngine {
  public createAnnouncementNotification(params: {
    recipientId: string;
    announcementTitle: string;
    priority: string;
    announcementId: string;
  }): ExperienceNotification {
    return {
      recipientId: params.recipientId,
      type: 'ANNOUNCEMENT',
      title: `New Announcement: ${params.announcementTitle}`,
      body: `A new ${params.priority.toLowerCase()} announcement has been published. Please review it.`,
      actionUrl: `/experience/announcements/${params.announcementId}`,
      metadata: { announcementId: params.announcementId, priority: params.priority },
    };
  }

  public createRecognitionNotification(params: {
    recipientId: string;
    giverName: string;
    awardTitle: string;
    points: number;
    awardId: string;
  }): ExperienceNotification {
    return {
      recipientId: params.recipientId,
      type: 'RECOGNITION',
      title: `🎉 You received recognition from ${params.giverName}!`,
      body: `${params.giverName} recognized you: "${params.awardTitle}" (+${params.points} points).`,
      actionUrl: `/experience/recognition/${params.awardId}`,
      metadata: { awardId: params.awardId, points: params.points },
    };
  }

  public createSurveyReminder(params: {
    recipientId: string;
    surveyTitle: string;
    surveyId: string;
    dueDate?: string;
  }): ExperienceNotification {
    return {
      recipientId: params.recipientId,
      type: 'SURVEY_REMINDER',
      title: `Survey Reminder: ${params.surveyTitle}`,
      body: `Please take a few moments to share your confidential feedback.${params.dueDate ? ` Due by ${params.dueDate}.` : ''}`,
      actionUrl: `/experience/surveys/${params.surveyId}`,
      metadata: { surveyId: params.surveyId },
    };
  }

  public createEventInvitation(params: {
    recipientId: string;
    eventTitle: string;
    eventId: string;
    startsAt: string;
  }): ExperienceNotification {
    return {
      recipientId: params.recipientId,
      type: 'EVENT_INVITATION',
      title: `Event Invitation: ${params.eventTitle}`,
      body: `You are invited to join "${params.eventTitle}" on ${params.startsAt}.`,
      actionUrl: `/experience/events/${params.eventId}`,
      metadata: { eventId: params.eventId, startsAt: params.startsAt },
    };
  }

  public createRewardRedemptionNotification(params: {
    recipientId: string;
    itemName: string;
    pointsSpent: number;
    status: string;
  }): ExperienceNotification {
    return {
      recipientId: params.recipientId,
      type: 'REWARD_REDEMPTION',
      title: `Reward Redemption Update: ${params.itemName}`,
      body: `Your redemption of "${params.itemName}" (${params.pointsSpent} pts) is now ${params.status.toLowerCase()}.`,
      actionUrl: `/experience/rewards/history`,
      metadata: { itemName: params.itemName, pointsSpent: params.pointsSpent, status: params.status },
    };
  }
}

export const employeeExperienceNotificationEngine = new EmployeeExperienceNotificationEngine();
