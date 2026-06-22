import React, { useState } from 'react';
import { Megaphone, Plus, Bell, Users, Send, Edit3, Trash2 } from 'lucide-react';
import { useNotificationStore } from '../../store/notificationStore';
import { useAuthStore } from '../../store/authStore';
import Card, { CardBody, CardHeader } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import Input, { Textarea, Select } from '../../components/ui/Input';
import { getRelativeTime, formatDateTime } from '../../utils/helpers';
import toast from 'react-hot-toast';

const PRIORITY_COLORS = {
  high: 'bg-red-100 text-red-700 border-red-200',
  medium: 'bg-amber-100 text-amber-700 border-amber-200',
  low: 'bg-blue-100 text-blue-700 border-blue-200',
};

const AnnouncementsPage = () => {
  const { announcements, addAnnouncement, addNotification, notifications } = useNotificationStore();
  const { users } = useAuthStore();
  const [showModal, setShowModal] = useState(false);
  const [filterPriority, setFilterPriority] = useState('all');
  const [form, setForm] = useState({ title: '', content: '', priority: 'medium' });
  const [errors, setErrors] = useState({});
  const [notifModal, setNotifModal] = useState(false);
  const [notifForm, setNotifForm] = useState({ title: '', message: '', targetEmployee: 'all', type: 'announcement' });

  const employees = users.filter(u => u.role === 'employee' && u.status === 'active');

  const filteredAnn = filterPriority === 'all'
    ? announcements
    : announcements.filter(a => a.priority === filterPriority);

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Title is required';
    if (!form.content.trim() || form.content.trim().length < 10) e.content = 'Content must be at least 10 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    addAnnouncement(form);

    setForm({ title: '', content: '', priority: 'medium' });
    setShowModal(false);
    toast.success('📢 Announcement published and employees notified!');
  };

  const handleSendNotif = (ev) => {
    ev.preventDefault();
    if (!notifForm.title.trim() || !notifForm.message.trim()) {
      toast.error('Please fill all fields');
      return;
    }
    const targets = notifForm.targetEmployee === 'all'
      ? employees
      : employees.filter(e => String(e.id) === notifForm.targetEmployee);

    targets.forEach(emp => {
      addNotification({
        employeeId: emp.id,
        type: notifForm.type,
        title: notifForm.title,
        message: notifForm.message,
      });
    });

    setNotifForm({ title: '', message: '', targetEmployee: 'all', type: 'announcement' });
    setNotifModal(false);
    toast.success(`🔔 Notification sent to ${targets.length} employee${targets.length !== 1 ? 's' : ''}!`);
  };

  // Recent notifications sent
  const sentNotifs = notifications
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 10);

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Announcements', value: announcements.length, color: 'bg-gray-50 border-gray-200' },
          { label: 'High Priority', value: announcements.filter(a => a.priority === 'high').length, color: 'bg-red-50 border-red-200' },
          { label: 'Medium Priority', value: announcements.filter(a => a.priority === 'medium').length, color: 'bg-amber-50 border-amber-200' },
          { label: 'Low Priority', value: announcements.filter(a => a.priority === 'low').length, color: 'bg-blue-50 border-blue-200' },
        ].map(s => (
          <div key={s.label} className={`${s.color} border rounded-2xl p-4`}>
            <p className="text-xs text-gray-500 font-medium">{s.label}</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <Button onClick={() => setShowModal(true)} icon={<Plus size={16} />}>
          New Announcement
        </Button>
        <Button variant="secondary" onClick={() => setNotifModal(true)} icon={<Bell size={16} />}>
          Send Notification
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Announcements */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <Megaphone size={16} className="text-violet-600" />
                Announcements
              </h3>
              <select
                value={filterPriority}
                onChange={e => setFilterPriority(e.target.value)}
                className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-violet-500"
              >
                <option value="all">All Priority</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </CardHeader>
          <CardBody className="p-0">
            <div className="divide-y divide-gray-50 max-h-[500px] overflow-y-auto">
              {filteredAnn.map(ann => (
                <div key={ann.id} className="p-5 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      ann.priority === 'high' ? 'bg-red-100 text-red-600' :
                      ann.priority === 'medium' ? 'bg-amber-100 text-amber-600' :
                      'bg-blue-100 text-blue-600'
                    }`}>
                      <Megaphone size={18} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold text-gray-900 text-sm">{ann.title}</h4>
                        <Badge className={PRIORITY_COLORS[ann.priority]} size="sm">{ann.priority}</Badge>
                      </div>
                      <p className="text-sm text-gray-600 leading-relaxed">{ann.content}</p>
                      <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                        <span>By {ann.postedBy}</span>
                        <span>·</span>
                        <span>{getRelativeTime(ann.postedAt)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {filteredAnn.length === 0 && (
                <div className="text-center py-10 text-gray-400">
                  <Megaphone size={28} className="mx-auto mb-2" />
                  <p className="text-sm">No announcements found</p>
                </div>
              )}
            </div>
          </CardBody>
        </Card>

        {/* Recent Notifications Sent */}
        <Card>
          <CardHeader>
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <Bell size={16} className="text-amber-600" />
              Recent Notifications Sent
            </h3>
          </CardHeader>
          <CardBody className="p-0">
            <div className="divide-y divide-gray-50 max-h-[500px] overflow-y-auto">
              {sentNotifs.map(notif => {
                const emp = users.find(u => u.id === notif.employeeId);
                return (
                  <div key={notif.id} className="flex items-start gap-3 p-4 hover:bg-gray-50 transition-colors">
                    <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center text-base flex-shrink-0">
                      {notif.type === 'announcement' ? '📢' : notif.type === 'reminder' ? '⏰' : notif.type === 'leave_approved' ? '✅' : '🔔'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-medium text-gray-900 truncate">{notif.title}</p>
                        <p className="text-xs text-gray-400 flex-shrink-0">{getRelativeTime(notif.createdAt)}</p>
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{notif.message}</p>
                      <p className="text-xs text-violet-600 mt-0.5">To: {emp?.fullName || 'Unknown'}</p>
                    </div>
                  </div>
                );
              })}
              {sentNotifs.length === 0 && (
                <div className="text-center py-10 text-gray-400">
                  <Bell size={28} className="mx-auto mb-2" />
                  <p className="text-sm">No notifications sent yet</p>
                </div>
              )}
            </div>
          </CardBody>
        </Card>
      </div>

      {/* New Announcement Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="New Announcement">
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <Input
            id="announcement-title"
            label="Title"
            value={form.title}
            onChange={e => setForm({ ...form, title: e.target.value })}
            placeholder="e.g. Office closed on Diwali"
            error={errors.title}
            required
          />
          <Textarea
            id="announcement-content"
            label="Content"
            value={form.content}
            onChange={e => setForm({ ...form, content: e.target.value })}
            placeholder="Write the full announcement message..."
            rows={5}
            error={errors.content}
            required
          />
          <Select
            label="Priority"
            value={form.priority}
            onChange={e => setForm({ ...form, priority: e.target.value })}
          >
            <option value="low">🔵 Low</option>
            <option value="medium">🟡 Medium</option>
            <option value="high">🔴 High</option>
          </Select>
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-3">
            <p className="text-xs text-blue-700">
              📢 This announcement will be published and all active employees ({employees.length}) will be notified.
            </p>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button type="submit" icon={<Send size={14} />}>Publish Announcement</Button>
          </div>
        </form>
      </Modal>

      {/* Send Notification Modal */}
      <Modal isOpen={notifModal} onClose={() => setNotifModal(false)} title="Send Notification">
        <form onSubmit={handleSendNotif} className="p-6 space-y-4">
          <Select
            label="Send To"
            value={notifForm.targetEmployee}
            onChange={e => setNotifForm({ ...notifForm, targetEmployee: e.target.value })}
          >
            <option value="all">👥 All Employees ({employees.length})</option>
            {employees.map(emp => (
              <option key={emp.id} value={String(emp.id)}>{emp.fullName}</option>
            ))}
          </Select>
          <Select
            label="Notification Type"
            value={notifForm.type}
            onChange={e => setNotifForm({ ...notifForm, type: e.target.value })}
          >
            <option value="announcement">📢 Announcement</option>
            <option value="reminder">⏰ Reminder</option>
            <option value="system">🔔 System Alert</option>
          </Select>
          <Input
            label="Title"
            value={notifForm.title}
            onChange={e => setNotifForm({ ...notifForm, title: e.target.value })}
            placeholder="Notification title"
            required
          />
          <Textarea
            label="Message"
            value={notifForm.message}
            onChange={e => setNotifForm({ ...notifForm, message: e.target.value })}
            placeholder="Write the notification message..."
            rows={4}
            required
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setNotifModal(false)}>Cancel</Button>
            <Button type="submit" icon={<Send size={14} />}>Send Notification</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AnnouncementsPage;
