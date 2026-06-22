import { create } from 'zustand';
import api from '../utils/api';

export const useLeaveStore = create((set, get) => ({
  leaves: [],
  balance: null,
  isLoading: false,

  // ─── Fetch all leaves (admin: all, employee: own) ────────────────────────────
  fetchLeaves: async () => {
    set({ isLoading: true });
    try {
      const res = await api.get('/leaves/');
      set({ leaves: res.data, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  // ─── Apply for leave (employee) ─────────────────────────────────────────────
  applyLeave: async (leaveData) => {
    try {
      const res = await api.post('/leaves/', leaveData);
      const newLeave = res.data;
      set((state) => ({ leaves: [newLeave, ...state.leaves] }));
      return { success: true, data: newLeave };
    } catch (err) {
      const message = err.response?.data
        ? Object.values(err.response.data).flat().join(' ')
        : 'Failed to apply leave.';
      return { success: false, message };
    }
  },

  // ─── Review leave (admin: approve / reject) ──────────────────────────────────
  reviewLeave: async (leaveId, newStatus, rejectionReason) => {
    try {
      const payload = { status: newStatus };
      if (rejectionReason) payload.rejectionReason = rejectionReason;
      const res = await api.patch(`/leaves/${leaveId}/review/`, payload);
      const updated = res.data;
      set((state) => ({
        leaves: state.leaves.map(l => l.id === leaveId ? updated : l),
      }));
      return { success: true, data: updated };
    } catch (err) {
      return { success: false, message: err.response?.data?.error || 'Review failed' };
    }
  },

  // ─── Delete pending leave (employee) ────────────────────────────────────────
  deleteLeave: async (leaveId) => {
    try {
      await api.delete(`/leaves/${leaveId}/`);
      set((state) => ({ leaves: state.leaves.filter(l => l.id !== leaveId) }));
      return { success: true };
    } catch (err) {
      return { success: false, message: err.response?.data?.error || 'Delete failed' };
    }
  },

  // ─── Fetch leave balance (employee) ─────────────────────────────────────────
  fetchLeaveBalance: async () => {
    try {
      const res = await api.get('/leaves/balance/');
      set({ balance: res.data });
      return res.data;
    } catch {
      return null;
    }
  },

  // ─── Selectors (computed from loaded data) ───────────────────────────────────
  getEmployeeLeaves: (employeeId) => {
    return get().leaves
      .filter(l => l.employeeId === employeeId)
      .sort((a, b) => b.appliedOn?.localeCompare(a.appliedOn));
  },

  getLeaveBalance: () => get().balance,
}));
