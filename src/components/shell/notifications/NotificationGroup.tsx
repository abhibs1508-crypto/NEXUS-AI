import React from 'react';
import { NotificationItem as NotificationModel } from '../../../stores/useNotificationStore';
import { NotificationItem } from './NotificationItem';

export interface NotificationGroupProps {
  title: string;
  items: NotificationModel[];
  onMarkRead: (id: string) => void;
  onActionClick?: (notification: NotificationModel, action: 'approve' | 'reject' | 'view') => void;
}

export const NotificationGroup: React.FC<NotificationGroupProps> = ({
  title,
  items,
  onMarkRead,
  onActionClick,
}) => {
  if (items.length === 0) return null;

  return (
    <div className="space-y-2">
      <div className="px-1 text-2xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        {title} ({items.length})
      </div>
      <div className="space-y-2">
        {items.map((item) => (
          <NotificationItem
            key={item.id}
            notification={item}
            onMarkRead={onMarkRead}
            onActionClick={onActionClick}
          />
        ))}
      </div>
    </div>
  );
};
