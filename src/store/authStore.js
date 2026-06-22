import { create } from 'zustand';
import api from '../utils/api';

export const useAuthStore = create((set, get) => ({
  user: (() => {
    try { return JSON.parse(localStorage.getItem('ws_user')); } catch { return null; }
  })(),
  users: [],
  token: localStorage.getItem('ws_access_token'),
  isLoading: false,
  error: null,

  // ─── Login ──────────────────────────────────────────────────────────────────
  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.post('/auth/login/', { email, password });
      const { access, refresh, user } = res.data;
      localStorage.setItem('ws_access_token', access);
      localStorage.setItem('ws_refresh_token', refresh);
      localStorage.setItem('ws_user', JSON.stringify(user));
      let users = [];
      if (user?.role === 'admin') {
        try {
          const employeesRes = await api.get('/auth/employees/');
          users = Array.isArray(employeesRes.data) ? employeesRes.data : [];
        } catch {
          users = [];
        }
      }
      set({ user, users, token: access, isLoading: false });
      return { success: true, user };
    } catch (err) {
      const message = err.response?.data?.message || 'Login failed. Please try again.';
      set({ isLoading: false, error: message });
      return { success: false, message };
    }
  },

  // ─── Register ───────────────────────────────────────────────────────────────
  register: async (fullName, email, password) => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.post('/auth/register/', { fullName, email, password });
      set({ isLoading: false });
      return { success: true, message: res.data.message };
    } catch (err) {
      const message = err.response?.data?.message || 'Registration failed. Please try again.';
      set({ isLoading: false, error: message });
      return { success: false, message };
    }
  },

  // ─── Logout ─────────────────────────────────────────────────────────────────
  logout: async () => {
    try {
      const refresh = localStorage.getItem('ws_refresh_token');
      await api.post('/auth/logout/', { refresh });
    } catch {}
    localStorage.removeItem('ws_access_token');
    localStorage.removeItem('ws_refresh_token');
    localStorage.removeItem('ws_user');
    set({ user: null, users: [], token: null });
  },

  // ─── Fetch current user profile ─────────────────────────────────────────────
  fetchMe: async () => {
    try {
      const res = await api.get('/auth/me/');
      const user = res.data;
      localStorage.setItem('ws_user', JSON.stringify(user));
      if (user?.role === 'admin') {
        try {
          const employeesRes = await api.get('/auth/employees/');
          set({ user, users: Array.isArray(employeesRes.data) ? employeesRes.data : [] });
        } catch {
          set({ user, users: [] });
        }
      } else {
        set({ user, users: [] });
      }
      return user;
    } catch {
      return null;
    }
  },

  // ─── Fetch all employees (admin) ─────────────────────────────────────────────
  fetchEmployees: async () => {
    try {
      const res = await api.get('/auth/employees/');
      const users = Array.isArray(res.data) ? res.data : [];
      set({ users });
      return users;
    } catch {
      set({ users: [] });
      return [];
    }
  },

  // ─── Update employee (admin) ─────────────────────────────────────────────────
  updateEmployee: async (userId, updates) => {
    try {
      const res = await api.put(`/auth/employees/${userId}/`, updates);
      const updated = res.data;
      set((state) => ({
        users: state.users.map(u => u.id === userId ? updated : u),
      }));
      // If updating self, sync local user
      const current = get().user;
      if (current && current.id === userId) {
        localStorage.setItem('ws_user', JSON.stringify(updated));
        set({ user: updated });
      }
      return { success: true, data: updated };
    } catch (err) {
      return { success: false, message: err.response?.data || 'Update failed' };
    }
  },

  // Backward-compatible alias used by some pages
  updateUser: async (userId, updates) => get().updateEmployee(userId, updates),

  // ─── Update employee status (admin) ─────────────────────────────────────────
  updateUserStatus: async (userId, newStatus) => {
    try {
      const res = await api.patch(`/auth/employees/${userId}/status/`, { status: newStatus });
      const updated = res.data;
      set((state) => ({
        users: state.users.map(u => u.id === userId ? updated : u),
      }));
      return { success: true, data: updated };
    } catch (err) {
      return { success: false, message: err.response?.data || 'Status update failed' };
    }
  },

  clearError: () => set({ error: null }),
}));
