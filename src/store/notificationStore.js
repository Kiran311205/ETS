import { create } from 'zustand';
import api from '../utils/api';

export const useNotificationStore = create((set, get) => ({
  notifications: [],
  announcements: [],
  isLoading: false,

  // ─── Fetch notifications for current user ────────────────────────────────────
  fetchNotifications: async () => {
    try {
      const res = await api.get('/notifications/');
      set({ notifications: res.data });
    } catch {}
  },

  // ─── Fetch all announcements ─────────────────────────────────────────────────
  fetchAnnouncements: async () => {
    try {
      const res = await api.get('/announcements/');
      set({ announcements: res.data });
    } catch {}
  },

  // ─── Add individual notification ──────────────────────────────────────────────
  addNotification: async (notifData) => {
    try {
      const res = await api.post('/notifications/', notifData);
      const newNotif = res.data;
      set((state) => ({ notifications: [newNotif, ...state.notifications] }));
      return { success: true, data: newNotif };
    } catch (err) {
      return { success: false, message: err.response?.data?.error || 'Failed to send notification' };
    }
  },

  // ─── Mark single notification as read ───────────────────────────────────────
  markAsRead: async (notificationId) => {
    try {
      const res = await api.patch(`/notifications/${notificationId}/read/`);
      const updated = res.data;
      set((state) => ({
        notifications: state.notifications.map(n =>
          n.id === notificationId ? updated : n
        ),
      }));
    } catch {}
  },

  // ─── Mark all notifications as read ─────────────────────────────────────────
  markAllAsRead: async () => {
    try {
      await api.post('/notifications/mark-all-read/');
      set((state) => ({
        notifications: state.notifications.map(n => ({ ...n, isRead: true })),
      }));
    } catch {}
  },

  // ─── Add announcement (admin) — also broadcasts to employees ────────────────
  addAnnouncement: async (announcementData) => {
    try {
      const res = await api.post('/announcements/', announcementData);
      const newAnn = res.data;
      set((state) => ({ announcements: [newAnn, ...state.announcements] }));
      return { success: true, data: newAnn };
    } catch (err) {
      return { success: false, message: err.response?.data?.error || 'Failed to post announcement' };
    }
  },

  // ─── Delete announcement (admin) ────────────────────────────────────────────
  deleteAnnouncement: async (announcementId) => {
    try {
      await api.delete(`/announcements/${announcementId}/`);
      set((state) => ({
        announcements: state.announcements.filter(a => a.id !== announcementId),
      }));
      return { success: true };
    } catch (err) {
      return { success: false, message: err.response?.data?.error || 'Delete failed' };
    }
  },

  // ─── Selectors ───────────────────────────────────────────────────────────────
  getEmployeeNotifications: () => get().notifications,

  getUnreadCount: () => get().notifications.filter(n => !n.isRead).length,
}));
