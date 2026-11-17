'use client';

import React, { useState, useMemo } from 'react';
import { CheckCheck } from 'lucide-react';
import { Drawer } from '../../shared/Drawer';
import { Button } from '../../shared/Button';
import { NotificationList } from './NotificationList';
import { useNotificationStore, NotificationItem as NotificationModel } from '../../../stores/useNotificationStore';
import { shellObservability } from '../observability/shellObservability';

export interface NotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({ isOpen, onClose }) => {
  const { notifications, unreadCount, markAsRead, markAllAsRead, setNotifications } =
    useNotificationStore();
  const [activeFilter, setActiveFilter] = useState<'all' | 'approvals' | 'system'>('all');

  const filteredNotifications = useMemo(() => {
    if (activeFilter === 'all') return notifications;
    if (activeFilter === 'approvals') {
      return notifications.filter((n) => n.type === 'approval');
    }
    return notifications.filter((n) => n.type !== 'approval');
  }, [notifications, activeFilter]);

  const handleAction = (notification: NotificationModel, action: 'approve' | 'reject' | 'view') => {
    // Optimistic removal from queue
    markAsRead(notification.id);
    shellObservability.track({
      category: 'notification',
      action: `notification_${action}`,
      label: notification.title,
      metadata: { notificationId: notification.id },
    });

    if (action === 'approve') {
      // Optimistic update
      setNotifications(notifications.filter((n) => n.id !== notification.id));
    }
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title="Notifications & Tasks"
      description={`You have ${unreadCount} unread actionable items.`}
      width="w-full sm:max-w-md"
    >
      <div className="flex flex-col h-full">
        {/* Filters and Actions Bar */}
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setActiveFilter('all')}
              className={`px-2.5 py-1 text-xs rounded-[var(--radius-xs)] font-medium transition-colors ${
                activeFilter === 'all'
                  ? 'bg-[var(--surface-card-hover)] text-[var(--text-primary)] font-semibold'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              All ({notifications.length})
            </button>
            <button
              onClick={() => setActiveFilter('approvals')}
              className={`px-2.5 py-1 text-xs rounded-[var(--radius-xs)] font-medium transition-colors ${
                activeFilter === 'approvals'
                  ? 'bg-[var(--surface-card-hover)] text-[var(--accent-primary)] font-semibold'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Approvals
            </button>
            <button
              onClick={() => setActiveFilter('system')}
              className={`px-2.5 py-1 text-xs rounded-[var(--radius-xs)] font-medium transition-colors ${
                activeFilter === 'system'
                  ? 'bg-[var(--surface-card-hover)] text-[var(--text-primary)] font-semibold'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              System
            </button>
          </div>

          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={markAllAsRead}
              className="text-2xs gap-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] p-0 h-auto"
            >
              <CheckCheck className="h-3 w-3" />
              <span>Mark all read</span>
            </Button>
          )}
        </div>

        {/* Notification Stream */}
        <div className="flex-1 overflow-y-auto custom-scrollbar pr-1">
          <NotificationList
            notifications={filteredNotifications}
            onMarkRead={markAsRead}
            onActionClick={handleAction}
          />
        </div>
      </div>
    </Drawer>
  );
};
