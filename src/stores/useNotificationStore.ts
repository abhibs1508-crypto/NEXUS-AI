import { create } from 'zustand';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'approval' | 'mention' | 'system' | 'info';
  category?: 'leave' | 'timesheet' | 'payroll' | 'security';
  isRead: boolean;
  createdAt: string;
  actionUrl?: string;
  actionPayload?: Record<string, unknown>;
}

interface NotificationState {
  notifications: NotificationItem[];
  unreadCount: number;

  setNotifications: (items: NotificationItem[]) => void;
  addNotification: (item: Omit<NotificationItem, 'id' | 'isRead' | 'createdAt'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
}

export const useNotificationStore = create<NotificationState>((set) => ({
  notifications: [
    {
      id: 'notif-1',
      title: 'Leave Request Pending',
      message: 'Sarah Jenkins requested 3 days Casual Leave.',
      type: 'approval',
      category: 'leave',
      isRead: false,
      createdAt: new Date().toISOString(),
      actionUrl: '/workflows/inbox',
    },
    {
      id: 'notif-2',
      title: 'Timesheet Submitted',
      message: 'Alex Wong submitted Week 44 Timesheet for approval.',
      type: 'approval',
      category: 'timesheet',
      isRead: false,
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      actionUrl: '/workflows/inbox',
    },
  ],
  unreadCount: 2,

  setNotifications: (items) =>
    set({
      notifications: items,
      unreadCount: items.filter((n) => !n.isRead).length,
    }),

  addNotification: (item) =>
    set((state) => {
      const newNotif: NotificationItem = {
        ...item,
        id: `notif-${Date.now()}`,
        isRead: false,
        createdAt: new Date().toISOString(),
      };
      const updated = [newNotif, ...state.notifications];
      return {
        notifications: updated,
        unreadCount: updated.filter((n) => !n.isRead).length,
      };
    }),

  markAsRead: (id) =>
    set((state) => {
      const updated = state.notifications.map((n) =>
        n.id === id ? { ...n, isRead: true } : n
      );
      return {
        notifications: updated,
        unreadCount: updated.filter((n) => !n.isRead).length,
      };
    }),

  markAllAsRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, isRead: true })),
      unreadCount: 0,
    })),

  removeNotification: (id) =>
    set((state) => {
      const updated = state.notifications.filter((n) => n.id !== id);
      return {
        notifications: updated,
        unreadCount: updated.filter((n) => !n.isRead).length,
      };
    }),
}));
