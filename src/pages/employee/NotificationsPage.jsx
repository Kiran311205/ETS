import React, { useState } from 'react';
import { Bell, CheckCheck, Filter, Megaphone, Calendar, Clock, Briefcase, Info } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useNotificationStore } from '../../store/notificationStore';
import Card, { CardBody, CardHeader } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import { getRelativeTime, formatDateTime } from '../../utils/helpers';

const TYPE_CONFIG = {
  leave_approved: { icon: '✅', color: 'bg-emerald-100 text-emerald-700', label: 'Leave Approved' },
  leave_rejected: { icon: '❌', color: 'bg-red-100 text-red-700', label: 'Leave Rejected' },
  announcement: { icon: '📢', color: 'bg-blue-100 text-blue-700', label: 'Announcement' },
  reminder: { icon: '⏰', color: 'bg-amber-100 text-amber-700', label: 'Reminder' },
  task: { icon: '📋', color: 'bg-violet-100 text-violet-700', label: 'Task' },
  system: { icon: '🔔', color: 'bg-gray-100 text-gray-700', label: 'System' },
};

const NotificationsPage = () => {
  const { user } = useAuthStore();
  const { getEmployeeNotifications, markAsRead, markAllAsRead, announcements } = useNotificationStore();
  const [filter, setFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('notifications');

  const notifications = getEmployeeNotifications(user?.id);
  const unread = notifications.filter(n => !n.isRead);

  const filtered = filter === 'all' ? notifications :
    filter === 'unread' ? notifications.filter(n => !n.isRead) :
    notifications.filter(n => n.type === filter);

  const handleMarkRead = (id) => markAsRead(id);
  const handleMarkAll = () => {
    markAllAsRead(user.id);
  };

  const priorityColors = {
    high: 'bg-red-100 text-red-700 border-red-200',
    medium: 'bg-amber-100 text-amber-700 border-amber-200',
    low: 'bg-blue-100 text-blue-700 border-blue-200',
  };

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm">
          <p className="text-xs text-gray-500 font-medium">Total</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{notifications.length}</p>
        </div>
        <div className="bg-violet-50 border border-violet-100 rounded-2xl p-4 shadow-sm">
          <p className="text-xs text-violet-600 font-medium">Unread</p>
          <p className="text-3xl font-bold text-violet-700 mt-1">{unread.length}</p>
        </div>
        <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 shadow-sm">
          <p className="text-xs text-emerald-600 font-medium">Read</p>
          <p className="text-3xl font-bold text-emerald-700 mt-1">{notifications.length - unread.length}</p>
        </div>
      </div>

      {/* Tabs */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
              {[
                { key: 'notifications', label: '🔔 Notifications' },
                { key: 'announcements', label: '📢 Announcements' },
              ].map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    activeTab === tab.key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            {activeTab === 'notifications' && (
              <div className="flex gap-2 items-center">
                <select
                  value={filter}
                  onChange={e => setFilter(e.target.value)}
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-violet-500"
                >
                  <option value="all">All Types</option>
                  <option value="unread">Unread Only</option>
                  <option value="leave_approved">Leave Approved</option>
                  <option value="leave_rejected">Leave Rejected</option>
                  <option value="announcement">Announcements</option>
                  <option value="reminder">Reminders</option>
                </select>
                {unread.length > 0 && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleMarkAll}
                    icon={<CheckCheck size={14} />}
                  >
                    Mark All Read
                  </Button>
                )}
              </div>
            )}
          </div>
        </CardHeader>

        <CardBody className="p-0">
          {activeTab === 'notifications' ? (
            <div className="divide-y divide-gray-50">
              {filtered.length > 0 ? (
                filtered.map(notif => {
                  const cfg = TYPE_CONFIG[notif.type] || TYPE_CONFIG.system;
                  return (
                    <div
                      key={notif.id}
                      className={`flex items-start gap-4 p-5 cursor-pointer hover:bg-gray-50 transition-colors group ${!notif.isRead ? 'bg-violet-50/40' : ''}`}
                      onClick={() => !notif.isRead && handleMarkRead(notif.id)}
                    >
                      <div className={`w-10 h-10 ${notif.isRead ? 'bg-gray-100' : 'bg-violet-100'} rounded-xl flex items-center justify-center text-xl flex-shrink-0`}>
                        {cfg.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className={`font-semibold text-sm ${notif.isRead ? 'text-gray-700' : 'text-gray-900'}`}>
                                {notif.title}
                              </h4>
                              {!notif.isRead && (
                                <span className="w-2 h-2 bg-violet-500 rounded-full flex-shrink-0" />
                              )}
                            </div>
                            <p className="text-sm text-gray-600 mt-1 leading-relaxed">{notif.message}</p>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <p className="text-xs text-gray-400">{getRelativeTime(notif.createdAt)}</p>
                            <Badge className={cfg.color} size="sm">{cfg.label}</Badge>
                          </div>
                        </div>
                        <p className="text-xs text-gray-400 mt-1.5">{formatDateTime(notif.createdAt)}</p>
                        {!notif.isRead && (
                          <button
                            className="text-xs text-violet-600 hover:text-violet-700 font-medium mt-1 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={(e) => { e.stopPropagation(); handleMarkRead(notif.id); }}
                          >
                            Mark as read →
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-16">
                  <Bell size={32} className="text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 text-sm">No notifications found</p>
                </div>
              )}
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {announcements.map(ann => (
                <div key={ann.id} className="p-5">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 flex-shrink-0">
                      <Megaphone size={18} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold text-gray-900">{ann.title}</h4>
                            <Badge className={priorityColors[ann.priority] || 'bg-gray-100 text-gray-600'} size="sm">
                              {ann.priority}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600 mt-2 leading-relaxed">{ann.content}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 mt-3 text-xs text-gray-400">
                        <span>Posted by <strong>{ann.postedBy}</strong></span>
                        <span>·</span>
                        <span>{getRelativeTime(ann.postedAt)}</span>
                        <span>·</span>
                        <span>{formatDateTime(ann.postedAt)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {announcements.length === 0 && (
                <div className="text-center py-16">
                  <Megaphone size={32} className="text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 text-sm">No announcements yet</p>
                </div>
              )}
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
};

export default NotificationsPage;
