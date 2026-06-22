import React, { useState, useEffect } from 'react';
import { Bell, Menu, Search, ChevronDown } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useNotificationStore } from '../../store/notificationStore';
import { getISTDate } from '../../store/attendanceStore';
import Avatar from '../ui/Avatar';
import { Link } from 'react-router-dom';

const Topbar = ({ onMenuClick, title }) => {
  const { user } = useAuthStore();
  const { getUnreadCount } = useNotificationStore();
  const [currentTime, setCurrentTime] = useState(getISTDate());
  const unread = user?.role === 'employee' ? getUnreadCount(user?.id) : 0;

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(getISTDate()), 1000);
    return () => clearInterval(interval);
  }, []);

  const timeStr = currentTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
  const dateStr = currentTime.toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' });

  return (
    <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-4 lg:px-6 flex-shrink-0 sticky top-0 z-30">
      {/* Left */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
        >
          <Menu size={20} />
        </button>
        <div>
          <h2 className="text-lg font-semibold text-gray-900 leading-none">{title}</h2>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-3">
        {/* IST Clock */}
        <div className="hidden md:flex flex-col items-end">
          <p className="text-sm font-semibold text-gray-700 timer-display">{timeStr}</p>
          <p className="text-xs text-gray-400">{dateStr} IST</p>
        </div>

        {/* Notifications */}
        {user?.role === 'employee' && (
          <Link
            to="/employee/notifications"
            className="relative p-2 rounded-xl text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors"
          >
            <Bell size={20} />
            {unread > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </Link>
        )}

        {/* User */}
        <div className="flex items-center gap-2 pl-3 border-l border-gray-200">
          <Avatar name={user?.fullName} size="sm" />
          <div className="hidden md:block">
            <p className="text-sm font-medium text-gray-900 leading-none">{user?.fullName?.split(' ')[0]}</p>
            <p className="text-xs text-gray-500 mt-0.5">{user?.department}</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Topbar;
