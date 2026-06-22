import React, { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar, { MobileSidebar } from './Sidebar';
import Topbar from './Topbar';
import { useAuthStore } from '../../store/authStore';
import { useNotificationStore } from '../../store/notificationStore';
import { useWorkStore } from '../../store/workStore';
import { useLeaveStore } from '../../store/leaveStore';
import { useAttendanceStore } from '../../store/attendanceStore';

const PAGE_TITLES = {
  '/employee': 'Dashboard',
  '/employee/attendance': 'Attendance',
  '/employee/work': 'Work Logs',
  '/employee/leave': 'Leave Management',
  '/employee/notifications': 'Notifications',
  '/admin': 'Admin Dashboard',
  '/admin/employees': 'Employee Management',
  '/admin/attendance': 'Attendance Monitor',
  '/admin/work': 'Work Monitor',
  '/admin/leave': 'Leave Requests',
  '/admin/analytics': 'Analytics',
  '/admin/announcements': 'Announcements',
};

const DashboardLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { user, fetchEmployees } = useAuthStore();
  const { fetchNotifications, fetchAnnouncements } = useNotificationStore();
  const { fetchTasks } = useWorkStore();
  const { fetchLeaves, fetchLeaveBalance } = useLeaveStore();
  const { fetchRecords } = useAttendanceStore();
  const title = PAGE_TITLES[location.pathname] || 'sskatt';

  useEffect(() => {
    if (user) {
      fetchNotifications();
      fetchAnnouncements();
      fetchTasks();
      fetchLeaves();
      fetchLeaveBalance();
      fetchRecords();
    }
    if (user?.role === 'admin') {
      fetchEmployees();
    }
  }, [user, fetchEmployees, fetchNotifications, fetchAnnouncements, fetchTasks, fetchLeaves, fetchLeaveBalance, fetchRecords]);

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* Desktop Sidebar */}
      <div className="hidden lg:flex">
        <Sidebar />
      </div>

      {/* Mobile Sidebar */}
      <MobileSidebar isOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Topbar onMenuClick={() => setMobileOpen(true)} title={title} />
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
