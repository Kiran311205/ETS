import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Clock, Briefcase, Calendar, Bell, Settings,
  Users, BarChart3, Shield, LogOut, ChevronLeft, ChevronRight,
  Building2, FileText, TrendingUp, Menu, X
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useNotificationStore } from '../../store/notificationStore';
import Avatar from '../ui/Avatar';
import toast from 'react-hot-toast';

const EMPLOYEE_MENU = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/employee' },
  { label: 'Attendance', icon: Clock, path: '/employee/attendance' },
  { label: 'Work Logs', icon: Briefcase, path: '/employee/work' },
  { label: 'Leave', icon: Calendar, path: '/employee/leave' },
  { label: 'Notifications', icon: Bell, path: '/employee/notifications' },
];

const ADMIN_MENU = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/admin' },
  { label: 'Employees', icon: Users, path: '/admin/employees' },
  { label: 'Attendance', icon: Clock, path: '/admin/attendance' },
  { label: 'Work Monitor', icon: Briefcase, path: '/admin/work' },
  { label: 'Leave Requests', icon: Calendar, path: '/admin/leave' },
  { label: 'Analytics', icon: TrendingUp, path: '/admin/analytics' },
  { label: 'Announcements', icon: Bell, path: '/admin/announcements' },
];

const Sidebar = ({ isMobile = false, onClose }) => {
  const { user, logout } = useAuthStore();
  const { getUnreadCount } = useNotificationStore();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const unread = user?.role === 'employee' ? getUnreadCount(user.id) : 0;
  const menu = user?.role === 'admin' ? ADMIN_MENU : EMPLOYEE_MENU;

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const sidebarWidth = collapsed && !isMobile ? 'w-20' : 'w-64';

  return (
    <aside className={`
      ${isMobile ? 'w-72' : sidebarWidth}
      h-screen bg-gray-900 flex flex-col transition-all duration-300 ease-in-out flex-shrink-0
      ${isMobile ? 'fixed inset-y-0 left-0 z-50 shadow-2xl' : 'relative'}
    `}>
      {/* Logo */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-gray-800">
        {(!collapsed || isMobile) && (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center flex-shrink-0">
              <Building2 size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-white font-bold text-base leading-none">sskatt</h1>
              <p className="text-gray-400 text-xs mt-0.5">
                {user?.role === 'admin' ? 'Admin Panel' : 'Employee Portal'}
              </p>
            </div>
          </div>
        )}
        {collapsed && !isMobile && (
          <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center mx-auto">
            <Building2 size={18} className="text-white" />
          </div>
        )}
        {isMobile ? (
          <button onClick={onClose} className="text-gray-400 hover:text-white p-1">
            <X size={20} />
          </button>
        ) : (
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-gray-800 transition-colors ml-auto"
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        )}
      </div>

      {/* Role Badge */}
      {(!collapsed || isMobile) && (
        <div className="px-4 py-3">
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg ${user?.role === 'admin' ? 'bg-amber-900/30 border border-amber-700/30' : 'bg-violet-900/30 border border-violet-700/30'}`}>
            <Shield size={12} className={user?.role === 'admin' ? 'text-amber-400' : 'text-violet-400'} />
            <span className={`text-xs font-medium ${user?.role === 'admin' ? 'text-amber-400' : 'text-violet-400'}`}>
              {user?.role === 'admin' ? 'Administrator' : 'Employee'}
            </span>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
        {menu.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/employee' || item.path === '/admin'}
            onClick={isMobile ? onClose : undefined}
            className={({ isActive }) => `
              flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative
              ${isActive
                ? 'bg-violet-600 text-white shadow-lg shadow-violet-900/30'
                : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }
              ${collapsed && !isMobile ? 'justify-center' : ''}
            `}
          >
            <item.icon size={18} className="flex-shrink-0" />
            {(!collapsed || isMobile) && (
              <>
                <span className="text-sm font-medium">{item.label}</span>
                {item.label === 'Notifications' && unread > 0 && (
                  <span className="ml-auto bg-red-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                    {unread > 9 ? '9+' : unread}
                  </span>
                )}
              </>
            )}
            {collapsed && !isMobile && item.label === 'Notifications' && unread > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            )}
            {/* Tooltip on collapse */}
            {collapsed && !isMobile && (
              <div className="absolute left-full ml-3 px-2 py-1 bg-gray-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                {item.label}
              </div>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User Profile */}
      <div className="border-t border-gray-800 p-3">
        <div className={`flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-gray-800 transition-colors ${collapsed && !isMobile ? 'justify-center' : ''}`}>
          <Avatar name={user?.fullName} size="sm" status="online" className="flex-shrink-0" />
          {(!collapsed || isMobile) && (
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-medium truncate">{user?.fullName}</p>
              <p className="text-gray-500 text-xs truncate">{user?.email}</p>
            </div>
          )}
        </div>
        <button
          onClick={handleLogout}
          className={`
            mt-1 w-full flex items-center gap-3 px-3 py-2 rounded-xl text-gray-400
            hover:text-red-400 hover:bg-red-900/20 transition-all duration-200 text-sm
            ${collapsed && !isMobile ? 'justify-center' : ''}
          `}
        >
          <LogOut size={16} className="flex-shrink-0" />
          {(!collapsed || isMobile) && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
};

export const MobileSidebar = ({ isOpen, onClose }) => {
  if (!isOpen) return null;
  return (
    <>
      <div className="fixed inset-0 z-40 bg-gray-900/60 backdrop-blur-sm" onClick={onClose} />
      <Sidebar isMobile onClose={onClose} />
    </>
  );
};

export default Sidebar;
