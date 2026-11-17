import React from 'react';
import { NotificationItem as NotificationModel } from '../../../stores/useNotificationStore';
import { NotificationGroup } from './NotificationGroup';
import { EmptyState } from '../../shared/EmptyState';
import { Bell } from 'lucide-react';

export interface NotificationListProps {
  notifications: NotificationModel[];
  onMarkRead: (id: string) => void;
  onActionClick?: (notification: NotificationModel, action: 'approve' | 'reject' | 'view') => void;
}

export const NotificationList: React.FC<NotificationListProps> = ({
  notifications,
  onMarkRead,
  onActionClick,
}) => {
  if (notifications.length === 0) {
    return (
      <EmptyState
        title="All caught up"
        message="You have no notifications or pending operational tasks at this moment."
        icon={<Bell className="h-5 w-5" />}
        className="py-12"
      />
    );
  }

  // Group by Unread vs Read
  const unreadItems = notifications.filter((n) => !n.isRead);
  const readItems = notifications.filter((n) => n.isRead);

  return (
    <div className="space-y-6">
      {unreadItems.length > 0 && (
        <NotificationGroup
          title="Unread Activity"
          items={unreadItems}
          onMarkRead={onMarkRead}
          onActionClick={onActionClick}
        />
      )}

      {readItems.length > 0 && (
        <NotificationGroup
          title="Earlier"
          items={readItems}
          onMarkRead={onMarkRead}
          onActionClick={onActionClick}
        />
      )}
    </div>
  );
};
