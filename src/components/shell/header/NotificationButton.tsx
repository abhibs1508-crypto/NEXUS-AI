import React from 'react';
import { Bell } from 'lucide-react';
import { useNotificationStore } from '../../../stores/useNotificationStore';
import { UnreadBadge } from '../notifications/UnreadBadge';
import { Tooltip } from '../../shared/Tooltip';

export interface NotificationButtonProps {
  onClick: () => void;
}

export const NotificationButton: React.FC<NotificationButtonProps> = ({ onClick }) => {
  const { unreadCount } = useNotificationStore();

  return (
    <Tooltip content={`Notifications (${unreadCount} unread)`} side="bottom">
      <button
        type="button"
        onClick={onClick}
        aria-label="View notifications and pending tasks"
        className="relative flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-muted)] hover:bg-[var(--surface-card)] hover:text-[var(--text-primary)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent-primary)]"
      >
        <Bell className="h-4 w-4" />
        <UnreadBadge count={unreadCount} />
      </button>
    </Tooltip>
  );
};
