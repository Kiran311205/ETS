import { create } from 'zustand';
import api from '../utils/api';

export const useWorkStore = create((set, get) => ({
  tasks: [],
  isLoading: false,

  // ─── Fetch tasks (admin: all, employee: own) ─────────────────────────────────
  fetchTasks: async (params = {}) => {
    set({ isLoading: true });
    try {
      const res = await api.get('/tasks/', { params });
      set({ tasks: res.data, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  // ─── Add task ────────────────────────────────────────────────────────────────
  addTask: async (taskData) => {
    try {
      const res = await api.post('/tasks/', taskData);
      const newTask = res.data;
      set((state) => ({ tasks: [newTask, ...state.tasks] }));
      return { success: true, data: newTask };
    } catch (err) {
      const message = err.response?.data
        ? Object.values(err.response.data).flat().join(' ')
        : 'Failed to add task.';
      return { success: false, message };
    }
  },

  // ─── Update task ─────────────────────────────────────────────────────────────
  updateTask: async (taskId, updates) => {
    try {
      const res = await api.put(`/tasks/${taskId}/`, updates);
      const updated = res.data;
      set((state) => ({
        tasks: state.tasks.map(t => t.id === taskId ? updated : t),
      }));
      return { success: true, data: updated };
    } catch (err) {
      return { success: false, message: err.response?.data?.error || 'Update failed' };
    }
  },

  // ─── Delete task ─────────────────────────────────────────────────────────────
  deleteTask: async (taskId) => {
    try {
      await api.delete(`/tasks/${taskId}/`);
      set((state) => ({ tasks: state.tasks.filter(t => t.id !== taskId) }));
      return { success: true };
    } catch (err) {
      return { success: false, message: err.response?.data?.error || 'Delete failed' };
    }
  },

  // ─── Selectors ───────────────────────────────────────────────────────────────
  getEmployeeTasks: (employeeId, date) => {
    return get().tasks.filter(
      t => t.employeeId === employeeId && (!date || t.date === date)
    );
  },

  getAllTasks: (date) => {
    return get().tasks.filter(t => !date || t.date === date);
  },
}));
