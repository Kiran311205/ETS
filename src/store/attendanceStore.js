import { create } from 'zustand';
import api from '../utils/api';

// ─── IST Helpers (kept for frontend display) ──────────────────────────────────
export const getISTDate = () => {
  const now = new Date();
  return new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
};

export const getISTDateString = () => {
  const ist = getISTDate();
  return `${ist.getFullYear()}-${String(ist.getMonth() + 1).padStart(2, '0')}-${String(ist.getDate()).padStart(2, '0')}`;
};

export const formatTime = (date) => {
  if (!date) return '--:--';
  return new Date(date).toLocaleTimeString('en-IN', {
    hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata',
  });
};

export const formatDuration = (seconds) => {
  if (!seconds || seconds < 0) return '0h 0m';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return `${h}h ${m}m`;
};

export const getDurationSeconds = (start, end) => {
  if (!start || !end) return 0;
  return Math.floor((new Date(end) - new Date(start)) / 1000);
};

// ─── Attendance Store ─────────────────────────────────────────────────────────
export const useAttendanceStore = create((set, get) => ({
  records: [],
  todayRecord: null,
  isLoading: false,

  // Fetch all records (admin gets all, employee gets own)
  fetchRecords: async (params = {}) => {
    set({ isLoading: true });
    try {
      const res = await api.get('/attendance/', { params });
      set({ records: res.data, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  // Initialize today's record for logged-in user
  initToday: async () => {
    try {
      const res = await api.get('/attendance/today/');
      set({ todayRecord: res.data || null });
    } catch {
      set({ todayRecord: null });
    }
  },

  // Clock in
  clockIn: async () => {
    try {
      const res = await api.post('/attendance/clock-in/');
      const record = res.data;
      set((state) => ({
        records: [record, ...state.records],
        todayRecord: record,
      }));
      return { success: true, data: record };
    } catch (err) {
      return { success: false, message: err.response?.data?.error || 'Clock-in failed' };
    }
  },

  // Start break
  startBreak: async () => {
    try {
      const res = await api.post('/attendance/break-start/');
      const record = res.data;
      set((state) => ({
        records: state.records.map(r => r.id === record.id ? record : r),
        todayRecord: record,
      }));
      return { success: true, data: record };
    } catch (err) {
      return { success: false, message: err.response?.data?.error || 'Break start failed' };
    }
  },

  // Resume from break
  resumeWork: async () => {
    try {
      const res = await api.post('/attendance/break-end/');
      const record = res.data;
      set((state) => ({
        records: state.records.map(r => r.id === record.id ? record : r),
        todayRecord: record,
      }));
      return { success: true, data: record };
    } catch (err) {
      return { success: false, message: err.response?.data?.error || 'Resume failed' };
    }
  },

  // Clock out
  clockOut: async () => {
    try {
      const res = await api.post('/attendance/clock-out/');
      const record = res.data;
      set((state) => ({
        records: state.records.map(r => r.id === record.id ? record : r),
        todayRecord: record,
      }));
      return { success: true, data: record };
    } catch (err) {
      return { success: false, message: err.response?.data?.error || 'Clock-out failed' };
    }
  },

  // Refresh today's record from server
  refreshToday: async () => {
    try {
      const res = await api.get('/attendance/today/');
      set({ todayRecord: res.data || null });
    } catch {}
  },

  getEmployeeRecords: (userId) => {
    return get().records
      .filter(r => r.employeeId === userId)
      .sort((a, b) => b.date.localeCompare(a.date));
  },

  getTodayStats: () => {
    const today = getISTDateString();
    return get().records.filter(r => r.date === today);
  },
}));
