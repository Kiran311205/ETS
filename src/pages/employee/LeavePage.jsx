import React, { useState, useEffect } from 'react';
import {
  Calendar, Plus, Clock, CheckCircle, XCircle, AlertCircle,
  FileText, Info
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useLeaveStore } from '../../store/leaveStore';
import Card, { CardBody, CardHeader } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import Input, { Textarea, Select } from '../../components/ui/Input';
import { getStatusColor, getLeaveTypeColor, getLeaveTypeLabel, formatDate } from '../../utils/helpers';
import toast from 'react-hot-toast';

const LeaveForm = ({ onSubmit, onClose }) => {
  const [form, setForm] = useState({
    leaveType: 'casual',
    startDate: '',
    endDate: '',
    reason: '',
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.startDate) e.startDate = 'Start date required';
    if (!form.endDate) e.endDate = 'End date required';
    else if (new Date(form.endDate) < new Date(form.startDate)) e.endDate = 'End date must be after start date';
    if (!form.reason.trim() || form.reason.trim().length < 10) e.reason = 'Please provide a reason (min 10 chars)';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const days = form.startDate && form.endDate
    ? Math.max(0, Math.ceil((new Date(form.endDate) - new Date(form.startDate)) / (1000 * 60 * 60 * 24)) + 1)
    : 0;

  const handleSubmit = (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 space-y-4">
      <Select
        id="leaveType"
        label="Leave Type"
        value={form.leaveType}
        onChange={e => setForm({ ...form, leaveType: e.target.value })}
        required
      >
        <option value="sick">🏥 Sick Leave</option>
        <option value="casual">🏖️ Casual Leave</option>
        <option value="paid">💰 Paid Leave</option>
      </Select>

      <div className="grid grid-cols-2 gap-4">
        <Input
          id="startDate"
          label="Start Date"
          type="date"
          value={form.startDate}
          onChange={e => setForm({ ...form, startDate: e.target.value })}
          min={new Date().toISOString().split('T')[0]}
          error={errors.startDate}
          required
        />
        <Input
          id="endDate"
          label="End Date"
          type="date"
          value={form.endDate}
          onChange={e => setForm({ ...form, endDate: e.target.value })}
          min={form.startDate || new Date().toISOString().split('T')[0]}
          error={errors.endDate}
          required
        />
      </div>

      {days > 0 && (
        <div className="flex items-center gap-2 px-4 py-3 bg-blue-50 border border-blue-200 rounded-xl">
          <Info size={16} className="text-blue-600" />
          <p className="text-sm text-blue-700">
            <strong>{days} day{days > 1 ? 's' : ''}</strong> of {getLeaveTypeLabel(form.leaveType)} requested
          </p>
        </div>
      )}

      <Textarea
        id="reason"
        label="Reason"
        value={form.reason}
        onChange={e => setForm({ ...form, reason: e.target.value })}
        placeholder="Please provide a detailed reason for your leave request..."
        rows={4}
        error={errors.reason}
        required
      />

      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="submit" icon={<Calendar size={16} />}>Submit Application</Button>
      </div>
    </form>
  );
};

const LeaveStatusIcon = ({ status }) => {
  if (status === 'approved') return <CheckCircle size={16} className="text-emerald-600" />;
  if (status === 'rejected') return <XCircle size={16} className="text-red-600" />;
  return <Clock size={16} className="text-amber-600" />;
};

const LeavePage = () => {
  const { user } = useAuthStore();
  const { leaves, applyLeave, fetchLeaves, fetchLeaveBalance, getEmployeeLeaves, getLeaveBalance } = useLeaveStore();
  const [showModal, setShowModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [activeTab, setActiveTab] = useState('history');

  useEffect(() => {
    fetchLeaves();
    fetchLeaveBalance();
  }, []);

  const myLeaves = getEmployeeLeaves(user?.id);
  const balance = getLeaveBalance() || {};

  const filtered = filterStatus === 'all' ? myLeaves : myLeaves.filter(l => l.status === filterStatus);

  const handleApply = (form) => {
    const start = new Date(form.startDate);
    const end = new Date(form.endDate);
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

    // Check balance
    const bal = balance[form.leaveType];
    if (bal && days > bal.remaining) {
      toast.error(`Insufficient ${form.leaveType} leave balance! You have ${bal.remaining} days remaining.`);
      return;
    }

    applyLeave({ ...form, employeeId: user.id, employeeName: user.fullName });
    setShowModal(false);
    setActiveTab('history');
    toast.success('📋 Leave application submitted! Awaiting admin approval.');
  };

  const leaveTypeConfig = {
    sick: { label: 'Sick Leave', color: 'bg-red-500', bg: 'bg-red-50 border-red-200', text: 'text-red-700', icon: '🏥' },
    casual: { label: 'Casual Leave', color: 'bg-blue-500', bg: 'bg-blue-50 border-blue-200', text: 'text-blue-700', icon: '🏖️' },
    paid: { label: 'Paid Leave', color: 'bg-emerald-500', bg: 'bg-emerald-50 border-emerald-200', text: 'text-emerald-700', icon: '💰' },
  };

  return (
    <div className="space-y-6">
      {/* Leave Balance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {Object.entries(balance).map(([type, bal]) => {
          const cfg = leaveTypeConfig[type];
          const pct = Math.round((bal.remaining / bal.total) * 100);
          return (
            <div key={type} className={`${cfg.bg} border rounded-2xl p-5`}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <span className="text-2xl">{cfg.icon}</span>
                  <h3 className={`font-semibold ${cfg.text} mt-1`}>{cfg.label}</h3>
                </div>
                <div className="text-right">
                  <p className={`text-3xl font-bold ${cfg.text}`}>{bal.remaining}</p>
                  <p className="text-xs text-gray-500">of {bal.total} days total</p>
                </div>
              </div>
              <div className="h-2 bg-white/70 rounded-full overflow-hidden">
                <div
                  className={`h-full ${cfg.color} rounded-full transition-all`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>{bal.used} used</span>
                <span>{pct}% remaining</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Card */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
              {['history', 'apply'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    activeTab === tab ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {tab === 'history' ? '📋 Leave History' : '➕ Apply Leave'}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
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
              <Button onClick={() => setShowModal(true)} icon={<Plus size={16} />} size="sm">
                Apply Leave
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardBody>
          {activeTab === 'apply' ? (
            <div className="max-w-lg mx-auto">
              <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                <div className="flex items-start gap-3">
                  <AlertCircle size={18} className="text-amber-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-amber-800">Leave Application Guidelines</p>
                    <ul className="text-xs text-amber-700 mt-1 space-y-1 list-disc list-inside">
                      <li>Applications should be submitted at least 2 days in advance</li>
                      <li>Sick leave can be applied retrospectively with valid reason</li>
                      <li>Approved leaves cannot be cancelled without admin approval</li>
                    </ul>
                  </div>
                </div>
              </div>
              <LeaveForm onSubmit={handleApply} onClose={() => setActiveTab('history')} />
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.length > 0 ? (
                filtered.map(leave => {
                  const cfg = leaveTypeConfig[leave.leaveType] || {};
                  return (
                    <div key={leave.id} className="border border-gray-200 rounded-xl p-4 hover:border-gray-300 transition-colors">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center text-xl flex-shrink-0">
                            {cfg.icon || '📋'}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-semibold text-gray-900">{getLeaveTypeLabel(leave.leaveType)}</h4>
                              <Badge className={getStatusColor(leave.status)} size="sm">
                                <LeaveStatusIcon status={leave.status} />
                                {leave.status.charAt(0).toUpperCase() + leave.status.slice(1)}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-600 mt-1">
                              📅 {formatDate(leave.startDate)}
                              {leave.startDate !== leave.endDate && ` – ${formatDate(leave.endDate)}`}
                              <span className="ml-2 font-medium text-gray-900">({leave.days} day{leave.days > 1 ? 's' : ''})</span>
                            </p>
                            <p className="text-sm text-gray-500 mt-1 line-clamp-2">{leave.reason}</p>
                            {leave.rejectionReason && (
                              <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded-lg">
                                <p className="text-xs text-red-700">
                                  <strong>Rejection reason:</strong> {leave.rejectionReason}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className="text-xs text-gray-400">Applied on</p>
                          <p className="text-xs font-medium text-gray-600">{formatDate(leave.appliedOn)}</p>
                          {leave.reviewedBy && (
                            <>
                              <p className="text-xs text-gray-400 mt-1">Reviewed by</p>
                              <p className="text-xs font-medium text-gray-600">{leave.reviewedBy}</p>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-16">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Calendar size={28} className="text-gray-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No leave records</h3>
                  <p className="text-gray-500 text-sm mb-6">You haven't applied for any leaves yet</p>
                  <Button onClick={() => setShowModal(true)} icon={<Plus size={16} />}>Apply for Leave</Button>
                </div>
              )}
            </div>
          )}
        </CardBody>
      </Card>

      {/* Apply Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Apply for Leave">
        <LeaveForm onSubmit={handleApply} onClose={() => setShowModal(false)} />
      </Modal>
    </div>
  );
};

export default LeavePage;
