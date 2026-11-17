import React from 'react';
import {
  CheckCircle,
  Clock,
  Sparkles,
  Shield,
  TrendingUp,
  Info,
  Check,
} from 'lucide-react';
import { NotificationItem as NotificationModel } from '../../../stores/useNotificationStore';
import { Button } from '../../shared/Button';
import { cn } from '../../../lib/utils';

export interface NotificationItemProps {
  notification: NotificationModel;
  onMarkRead: (id: string) => void;
  onActionClick?: (notification: NotificationModel, action: 'approve' | 'reject' | 'view') => void;
}

export const NotificationItem: React.FC<NotificationItemProps> = ({
  notification,
  onMarkRead,
  onActionClick,
}) => {
  const getIcon = () => {
    switch (notification.type) {
      case 'approval':
        return <Clock className="h-4 w-4 text-[var(--accent-primary)]" />;
      case 'system':
        return <Info className="h-4 w-4 text-[var(--color-info)]" />;
      default:
        switch (notification.category) {
          case 'leave':
          case 'timesheet':
            return <CheckCircle className="h-4 w-4 text-[var(--color-success)]" />;
          case 'security':
            return <Shield className="h-4 w-4 text-[var(--color-danger)]" />;
          case 'payroll':
            return <TrendingUp className="h-4 w-4 text-[var(--color-warning)]" />;
          default:
            return <Sparkles className="h-4 w-4 text-[var(--accent-primary)]" />;
        }
    }
  };

  const formattedDate = new Date(notification.createdAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div
      className={cn(
        'group relative flex flex-col gap-2 rounded-[var(--radius-sm)] border p-3 transition-colors',
        notification.isRead
          ? 'border-[var(--border-subtle)] bg-[var(--surface-panel)]'
          : 'border-[var(--border-strong)] bg-[var(--surface-card)]'
      )}
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex items-start gap-2.5">
          <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded bg-[var(--surface-canvas)] border border-[var(--border-subtle)]">
            {getIcon()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[var(--text-primary)]">
                {notification.title}
              </span>
              {!notification.isRead && (
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-primary)]" />
              )}
            </div>
            <p className="mt-0.5 text-2xs text-[var(--text-secondary)] leading-relaxed">
              {notification.message}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <span className="font-mono text-2xs text-[var(--text-muted)]">{formattedDate}</span>
          {!notification.isRead && (
            <button
              type="button"
              onClick={() => onMarkRead(notification.id)}
              title="Mark as read"
              className="opacity-0 group-hover:opacity-100 p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-opacity"
            >
              <Check className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>

      {/* Quick Actions for Approvals */}
      {notification.type === 'approval' && (
        <div className="mt-1 flex items-center gap-2 pt-2 border-t border-[var(--border-subtle)]">
          <Button
            variant="primary"
            size="sm"
            className="h-6 text-2xs px-2"
            onClick={() => onActionClick?.(notification, 'approve')}
          >
            Approve
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-6 text-2xs px-2 text-[var(--color-danger)] hover:bg-[rgba(239,68,68,0.1)]"
            onClick={() => onActionClick?.(notification, 'reject')}
          >
            Reject
          </Button>
        </div>
      )}
    </div>
  );
};
