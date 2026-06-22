// @ts-nocheck
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useAuthStore } from './store/authStore'

// Auth
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'

// Layout
import DashboardLayout from './components/layout/DashboardLayout'

// Protected Route
import ProtectedRoute from './components/auth/ProtectedRoute'

// Employee Pages
import EmployeeDashboard from './pages/employee/EmployeeDashboard'
import AttendancePage from './pages/employee/AttendancePage'
import WorkPage from './pages/employee/WorkPage'
import LeavePage from './pages/employee/LeavePage'
import NotificationsPage from './pages/employee/NotificationsPage'

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard'
import EmployeesPage from './pages/admin/EmployeesPage'
import AdminAttendancePage from './pages/admin/AdminAttendancePage'
import AdminWorkPage from './pages/admin/AdminWorkPage'
import AdminLeavePage from './pages/admin/AdminLeavePage'
import AnalyticsPage from './pages/admin/AnalyticsPage'
import AnnouncementsPage from './pages/admin/AnnouncementsPage'
import NotFoundPage from './pages/NotFoundPage'

const RootRedirect = () => {
  const { user } = useAuthStore()
  if (!user) return <Navigate to="/login" replace />
  return <Navigate to={user.role === 'admin' ? '/admin' : '/employee'} replace />
}

const App = () => {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#1e293b',
            color: '#f8fafc',
            borderRadius: '12px',
            padding: '12px 16px',
            fontSize: '14px',
            fontWeight: '500',
            boxShadow: '0 10px 25px -5px rgba(0,0,0,0.2)',
          },
          success: {
            iconTheme: { primary: '#10b981', secondary: '#f8fafc' },
          },
          error: {
            iconTheme: { primary: '#ef4444', secondary: '#f8fafc' },
          },
        }}
      />
      <Routes>
        {/* Root */}
        <Route path="/" element={<RootRedirect />} />

        {/* Auth */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Employee Routes */}
        <Route
          path="/employee"
          element={
            <ProtectedRoute requiredRole="employee">
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<EmployeeDashboard />} />
          <Route path="attendance" element={<AttendancePage />} />
          <Route path="work" element={<WorkPage />} />
          <Route path="leave" element={<LeavePage />} />
          <Route path="notifications" element={<NotificationsPage />} />
        </Route>

        {/* Admin Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute requiredRole="admin">
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="employees" element={<EmployeesPage />} />
          <Route path="attendance" element={<AdminAttendancePage />} />
          <Route path="work" element={<AdminWorkPage />} />
          <Route path="leave" element={<AdminLeavePage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="announcements" element={<AnnouncementsPage />} />
        </Route>

        {/* 404 */}
        <Route path="/404" element={<NotFoundPage />} />

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
