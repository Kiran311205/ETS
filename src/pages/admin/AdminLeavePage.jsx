import React, { useState } from 'react';
import {
  Calendar, CheckCircle, XCircle, Clock, Filter, Search,
  AlertCircle, TrendingUp, FileText
} from 'lucide-react';
import { useLeaveStore } from '../../store/leaveStore';
import { useNotificationStore } from '../../store/notificationStore';
import Card, { CardBody, CardHeader } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import Modal from '../../components/ui/Modal';
import { Textarea } from '../../components/ui/Input';
import { getStatusColor, getLeaveTypeLabel, getLeaveTypeColor, formatDate } from '../../utils/helpers';
import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import toast from 'react-hot-toast';

const AdminLeavePage = () => {
  const { leaves, reviewLeave } = useLeaveStore();
  const { addNotification } = useNotificationStore();
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [search, setSearch] = useState('');
  const [rejectModal, setRejectModal] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [activeTab, setActiveTab] = useState('requests');

  const filtered = leaves.filter(l => {
    if (filterStatus !== 'all' && l.status !== filterStatus) return false;
    if (filterType !== 'all' && l.leaveType !== filterType) return false;
    if (search && !l.employeeName.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const stats = {
    total: leaves.length,
    pending: leaves.filter(l => l.status === 'pending').length,
    approved: leaves.filter(l => l.status === 'approved').length,
    rejected: leaves.filter(l => l.status === 'rejected').length,
  };

  const handleApprove = (leave) => {
    reviewLeave(leave.id, 'approved');
    addNotification({
      employeeId: leave.employeeId,
      type: 'leave_approved',
      title: 'Leave Approved ✅',
      message: `Your ${getLeaveTypeLabel(leave.leaveType)} from ${formatDate(leave.startDate)} to ${formatDate(leave.endDate)} has been approved.`,
    });
    toast.success(`✅ Leave approved for ${leave.employeeName}`);
  };

  const handleReject = () => {
    if (!rejectReason.trim()) { toast.error('Please provide a rejection reason'); return; }
    reviewLeave(rejectModal.id, 'rejected', rejectReason.trim());
    addNotification({
      employeeId: rejectModal.employeeId,
      type: 'leave_rejected',
      title: 'Leave Rejected',
      message: `Your ${getLeaveTypeLabel(rejectModal.leaveType)} has been rejected. Reason: ${rejectReason.trim()}`,
    });
    toast.error(`Leave rejected for ${rejectModal.employeeName}`);
    setRejectModal(null);
    setRejectReason('');
  };

  // Charts data
  const statusDist = [
    { name: 'Pending', value: stats.pending, color: '#f59e0b' },
    { name: 'Approved', value: stats.approved, color: '#10b981' },
    { name: 'Rejected', value: stats.rejected, color: '#ef4444' },
  ].filter(d => d.value > 0);

  const leaveTypeDist = [
    { name: 'Sick', value: leaves.filter(l => l.leaveType === 'sick').length, color: '#ef4444' },
    { name: 'Casual', value: leaves.filter(l => l.leaveType === 'casual').length, color: '#3b82f6' },
    { name: 'Paid', value: leaves.filter(l => l.leaveType === 'paid').length, color: '#10b981' },
  ].filter(d => d.value > 0);

  // Monthly leave data
  const monthlyLeave = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - (5 - i));
    const month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const monthLeaves = leaves.filter(l => l.appliedOn?.startsWith(month));
    return {
      month: d.toLocaleDateString('en-IN', { month: 'short' }),
      count: monthLeaves.length,
      approved: monthLeaves.filter(l => l.status === 'approved').length,
    };
  });

  const leaveTypeConfig = {
    sick: { icon: '🏥', color: 'bg-red-50 border-red-200 text-red-700' },
    casual: { icon: '🏖️', color: 'bg-blue-50 border-blue-200 text-blue-700' },
    paid: { icon: '💰', color: 'bg-emerald-50 border-emerald-200 text-emerald-700' },
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Requests', value: stats.total, color: 'bg-gray-50 border-gray-200' },
          { label: 'Pending', value: stats.pending, color: 'bg-amber-50 border-amber-200' },
          { label: 'Approved', value: stats.approved, color: 'bg-emerald-50 border-emerald-200' },
          { label: 'Rejected', value: stats.rejected, color: 'bg-red-50 border-red-200' },
        ].map(s => (
          <div key={s.label} className={`${s.color} border rounded-2xl p-4`}>
            <p className="text-xs text-gray-500 font-medium">{s.label}</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit">
        {[
          { key: 'requests', label: '📋 Leave Requests' },
          { key: 'analytics', label: '📊 Analytics' },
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

      {activeTab === 'requests' && (
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between flex-wrap">
              <div className="flex flex-wrap gap-3">
                <div className="relative">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search employee..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-violet-500 w-52"
                  />
                </div>
                <select
                  value={filterStatus}
                  onChange={e => setFilterStatus(e.target.value)}
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-violet-500"
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
                <select
                  value={filterType}
                  onChange={e => setFilterType(e.target.value)}
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-violet-500"
                >
                  <option value="all">All Types</option>
                  <option value="sick">Sick Leave</option>
                  <option value="casual">Casual Leave</option>
                  <option value="paid">Paid Leave</option>
                </select>
              </div>
              <p className="text-sm text-gray-500">{filtered.length} requests</p>
            </div>
          </CardHeader>
          <CardBody className="p-0">
            <div className="divide-y divide-gray-50">
              {filtered.length > 0 ? (
                filtered
                  .sort((a, b) => b.appliedOn.localeCompare(a.appliedOn))
                  .map(leave => {
                    const cfg = leaveTypeConfig[leave.leaveType] || {};
                    return (
                      <div key={leave.id} className="p-5 hover:bg-gray-50 transition-colors">
                        <div className="flex flex-col md:flex-row md:items-start gap-4">
                          <Avatar name={leave.employeeName} size="md" />
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 mb-2">
                              <h4 className="font-semibold text-gray-900">{leave.employeeName}</h4>
                              <Badge className={`${cfg.color} border`} size="sm">
                                {cfg.icon} {getLeaveTypeLabel(leave.leaveType)}
                              </Badge>
                              <Badge className={getStatusColor(leave.status)} size="sm">
                                {leave.status === 'pending' ? <Clock size={10} className="mr-1" /> : leave.status === 'approved' ? <CheckCircle size={10} className="mr-1" /> : <XCircle size={10} className="mr-1" />}
                                {leave.status.charAt(0).toUpperCase() + leave.status.slice(1)}
                              </Badge>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                              <div>
                                <p className="text-xs text-gray-500">From</p>
                                <p className="text-sm font-medium">{formatDate(leave.startDate)}</p>
                              </div>
                              <div>
                                <p className="text-xs text-gray-500">To</p>
                                <p className="text-sm font-medium">{formatDate(leave.endDate)}</p>
                              </div>
                              <div>
                                <p className="text-xs text-gray-500">Duration</p>
                                <p className="text-sm font-medium">{leave.days} day{leave.days > 1 ? 's' : ''}</p>
                              </div>
                              <div>
                                <p className="text-xs text-gray-500">Applied On</p>
                                <p className="text-sm font-medium">{formatDate(leave.appliedOn)}</p>
                              </div>
                            </div>
                            <div className="bg-gray-50 border border-gray-200 rounded-xl p-3">
                              <p className="text-xs text-gray-500 mb-1">Reason</p>
                              <p className="text-sm text-gray-700">{leave.reason}</p>
                            </div>
                            {leave.rejectionReason && (
                              <div className="mt-2 bg-red-50 border border-red-200 rounded-xl p-3">
                                <p className="text-xs text-red-600 font-medium mb-1">Rejection Reason</p>
                                <p className="text-sm text-red-700">{leave.rejectionReason}</p>
                              </div>
                            )}
                          </div>
                          {leave.status === 'pending' && (
                            <div className="flex md:flex-col gap-2 flex-shrink-0">
                              <Button
                                variant="success"
                                size="sm"
                                onClick={() => handleApprove(leave)}
                                icon={<CheckCircle size={14} />}
                              >
                                Approve
                              </Button>
                              <Button
                                variant="danger"
                                size="sm"
                                onClick={() => { setRejectModal(leave); setRejectReason(''); }}
                                icon={<XCircle size={14} />}
                              >
                                Reject
                              </Button>
                            </div>
                          )}
                          {leave.status !== 'pending' && (
                            <div className="flex-shrink-0 text-right">
                              <p className="text-xs text-gray-400">Reviewed by</p>
                              <p className="text-xs font-medium text-gray-600">{leave.reviewedBy || '--'}</p>
                              {leave.reviewedOn && (
                                <p className="text-xs text-gray-400">{formatDate(leave.reviewedOn)}</p>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })
              ) : (
                <div className="text-center py-16">
                  <Calendar size={32} className="text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 text-sm">No leave requests found</p>
                </div>
              )}
            </div>
          </CardBody>
        </Card>
      )}

      {activeTab === 'analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <h3 className="font-semibold text-gray-900">Leave Status Distribution</h3>
            </CardHeader>
            <CardBody>
              {statusDist.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={statusDist} cx="50%" cy="50%" outerRadius={80} dataKey="value" paddingAngle={3}>
                      {statusDist.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : <div className="h-40 flex items-center justify-center text-gray-400 text-sm">No data</div>}
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <h3 className="font-semibold text-gray-900">Leave Type Distribution</h3>
            </CardHeader>
            <CardBody>
              {leaveTypeDist.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={leaveTypeDist} cx="50%" cy="50%" outerRadius={80} dataKey="value" paddingAngle={3}>
                      {leaveTypeDist.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : <div className="h-40 flex items-center justify-center text-gray-400 text-sm">No data</div>}
            </CardBody>
          </Card>

          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <h3 className="font-semibold text-gray-900">Monthly Leave Trends</h3>
              </CardHeader>
              <CardBody>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={monthlyLeave}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }} />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar dataKey="count" fill="#8b5cf6" name="Applied" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="approved" fill="#10b981" name="Approved" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardBody>
            </Card>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      <Modal isOpen={!!rejectModal} onClose={() => setRejectModal(null)} title="Reject Leave Request" size="sm">
        {rejectModal && (
          <div className="p-6 space-y-4">
            <div className="bg-red-50 border border-red-200 rounded-xl p-4">
              <p className="text-sm font-medium text-red-800">{rejectModal.employeeName}</p>
              <p className="text-xs text-red-600">{getLeaveTypeLabel(rejectModal.leaveType)} · {rejectModal.days} day{rejectModal.days > 1 ? 's' : ''}</p>
              <p className="text-xs text-red-600">{formatDate(rejectModal.startDate)} – {formatDate(rejectModal.endDate)}</p>
            </div>
            <Textarea
              label="Rejection Reason"
              value={rejectReason}
              onChange={e => setRejectReason(e.target.value)}
              placeholder="Please provide a reason for rejecting this leave request..."
              rows={4}
              required
            />
            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setRejectModal(null)}>Cancel</Button>
              <Button variant="danger" onClick={handleReject} icon={<XCircle size={14} />}>Confirm Rejection</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdminLeavePage;
