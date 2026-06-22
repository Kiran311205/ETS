import React, { useState } from 'react';
import {
  Clock, Search, Filter, Calendar, Users, TrendingUp,
  AlertCircle, CheckCircle, Coffee, LogOut, Download
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useAttendanceStore, getISTDateString } from '../../store/attendanceStore';
import Card, { CardBody, CardHeader } from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import { getStatusColor, formatTimeIST, formatSecondsToHM } from '../../utils/helpers';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from 'recharts';

const AdminAttendancePage = () => {
  const { users } = useAuthStore();
  const { records, getTodayStats } = useAttendanceStore();
  const [selectedDate, setSelectedDate] = useState(getISTDateString());
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [activeTab, setActiveTab] = useState('daily'); // daily | monthly | analytics

  const employees = users.filter(u => u.role === 'employee' && u.status === 'active');
  const dateRecords = records.filter(r => r.date === selectedDate);

  // Combine with not-logged-in employees
  const allEmployeeStatus = employees.map(emp => {
    const record = dateRecords.find(r => r.employeeId === emp.id);
    return record ? { ...record, employeeName: emp.fullName } : {
      id: `absent_${emp.id}`,
      employeeId: emp.id,
      employeeName: emp.fullName,
      date: selectedDate,
      loginTime: null,
      logoutTime: null,
      status: 'absent',
      isLate: false,
      isEarlyLogout: false,
      effectiveWorkSeconds: 0,
      totalBreakSeconds: 0,
    };
  });

  const filtered = allEmployeeStatus.filter(r => {
    if (search && !r.employeeName.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterStatus !== 'all') {
      if (filterStatus === 'absent' && r.status !== 'absent') return false;
      if (filterStatus !== 'absent' && r.status !== filterStatus) return false;
    }
    return true;
  });

  const stats = {
    present: dateRecords.length,
    absent: employees.length - dateRecords.length,
    working: dateRecords.filter(r => r.status === 'working').length,
    onBreak: dateRecords.filter(r => r.status === 'on_break').length,
    loggedOut: dateRecords.filter(r => r.status === 'logged_out').length,
    late: dateRecords.filter(r => r.isLate).length,
    earlyLogout: dateRecords.filter(r => r.isEarlyLogout).length,
  };

  // Monthly chart data
  const today = new Date(selectedDate);
  const monthlyData = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (29 - i));
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const dayRecords = records.filter(r => r.date === dateStr);
    return {
      date: String(d.getDate()),
      present: dayRecords.length,
      late: dayRecords.filter(r => r.isLate).length,
      avgHours: dayRecords.length > 0
        ? +(dayRecords.reduce((acc, r) => acc + (r.effectiveWorkSeconds || 0), 0) / dayRecords.length / 3600).toFixed(1)
        : 0,
    };
  });

  const StatusBadge = ({ record }) => {
    if (record.status === 'absent') {
      return <Badge className="bg-red-100 text-red-700 border-red-200" size="sm">Absent</Badge>;
    }
    const badges = [];
    if (record.status === 'working') badges.push(<Badge key="w" className="bg-emerald-100 text-emerald-700 border-emerald-200" size="sm"><span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse mr-1" />Working</Badge>);
    if (record.status === 'on_break') badges.push(<Badge key="b" className="bg-amber-100 text-amber-700 border-amber-200" size="sm">On Break</Badge>);
    if (record.status === 'logged_out') badges.push(<Badge key="o" className="bg-gray-100 text-gray-700 border-gray-200" size="sm">Logged Out</Badge>);
    if (record.isLate) badges.push(<Badge key="l" className="bg-orange-100 text-orange-700 border-orange-200" size="sm">Late</Badge>);
    if (record.isEarlyLogout) badges.push(<Badge key="e" className="bg-red-100 text-red-700 border-red-200" size="sm">Early Exit</Badge>);
    return <div className="flex flex-wrap gap-1">{badges}</div>;
  };

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        {[
          { label: 'Present', value: stats.present, color: 'bg-emerald-50 border-emerald-200 text-emerald-800' },
          { label: 'Absent', value: stats.absent, color: 'bg-red-50 border-red-200 text-red-800' },
          { label: 'Working', value: stats.working, color: 'bg-violet-50 border-violet-200 text-violet-800' },
          { label: 'On Break', value: stats.onBreak, color: 'bg-amber-50 border-amber-200 text-amber-800' },
          { label: 'Logged Out', value: stats.loggedOut, color: 'bg-gray-50 border-gray-200 text-gray-800' },
          { label: 'Late', value: stats.late, color: 'bg-orange-50 border-orange-200 text-orange-800' },
          { label: 'Early Exit', value: stats.earlyLogout, color: 'bg-pink-50 border-pink-200 text-pink-800' },
        ].map(s => (
          <div key={s.label} className={`${s.color} border rounded-xl p-3 text-center`}>
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-xs font-medium mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit">
        {[
          { key: 'daily', label: '📅 Daily' },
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

      {activeTab === 'daily' && (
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
                <input
                  type="date"
                  value={selectedDate}
                  onChange={e => setSelectedDate(e.target.value)}
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-violet-500"
                />
                <select
                  value={filterStatus}
                  onChange={e => setFilterStatus(e.target.value)}
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-violet-500"
                >
                  <option value="all">All Status</option>
                  <option value="working">Working</option>
                  <option value="on_break">On Break</option>
                  <option value="logged_out">Logged Out</option>
                  <option value="absent">Absent</option>
                </select>
              </div>
              <p className="text-sm text-gray-500">
                {filtered.length} of {employees.length} employees
              </p>
            </div>
          </CardHeader>
          <CardBody className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-3">Employee</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-3">Login</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-3">Logout</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-3">Break</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-3">Work Hours</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-3">Progress</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.map(record => {
                    const emp = users.find(u => u.id === record.employeeId);
                    const pct = Math.min(Math.round(((record.effectiveWorkSeconds || 0) / (8 * 3600)) * 100), 100);
                    return (
                      <tr key={record.id} className="table-row-hover">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <Avatar name={record.employeeName} size="sm" status={
                              record.status === 'working' ? 'online' :
                              record.status === 'on_break' ? 'break' : 'offline'
                            } />
                            <div>
                              <p className="text-sm font-medium text-gray-900">{record.employeeName}</p>
                              <p className="text-xs text-gray-500">{emp?.department}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {record.loginTime ? formatTimeIST(record.loginTime) : '--'}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {record.logoutTime ? formatTimeIST(record.logoutTime) : '--'}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {formatSecondsToHM(record.totalBreakSeconds)}
                        </td>
                        <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                          {formatSecondsToHM(record.effectiveWorkSeconds)}
                        </td>
                        <td className="px-6 py-4 w-32">
                          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${pct >= 100 ? 'bg-emerald-500' : pct >= 50 ? 'bg-violet-500' : 'bg-amber-400'}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <p className="text-xs text-gray-400 mt-0.5">{pct}%</p>
                        </td>
                        <td className="px-6 py-4">
                          <StatusBadge record={record} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {filtered.length === 0 && (
                <div className="text-center py-12 text-gray-400">No attendance records found</div>
              )}
            </div>
          </CardBody>
        </Card>
      )}

      {activeTab === 'analytics' && (
        <div className="space-y-6">
          {/* Monthly Trend */}
          <Card>
            <CardHeader>
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <TrendingUp size={16} className="text-violet-600" />
                30-Day Attendance Trend
              </h3>
            </CardHeader>
            <CardBody>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} interval={4} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="present" fill="#8b5cf6" name="Present" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="late" fill="#f59e0b" name="Late" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardBody>
          </Card>

          {/* Average Work Hours */}
          <Card>
            <CardHeader>
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <Clock size={16} className="text-blue-600" />
                Average Work Hours Trend
              </h3>
            </CardHeader>
            <CardBody>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} interval={4} />
                  <YAxis domain={[0, 10]} tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Line type="monotone" dataKey="avgHours" stroke="#3b82f6" strokeWidth={2} dot={false} name="Avg Hours" />
                </LineChart>
              </ResponsiveContainer>
              <div className="mt-4 grid grid-cols-3 gap-4">
                <div className="bg-gray-50 rounded-xl p-3 text-center">
                  <p className="text-xs text-gray-500">Avg Attendance</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {employees.length > 0
                      ? Math.round((records.length / Math.max(1, [...new Set(records.map(r => r.date))].length)) / employees.length * 100)
                      : 0}%
                  </p>
                </div>
                <div className="bg-gray-50 rounded-xl p-3 text-center">
                  <p className="text-xs text-gray-500">Avg Work Hours</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {records.length > 0
                      ? (records.reduce((acc, r) => acc + (r.effectiveWorkSeconds || 0), 0) / records.length / 3600).toFixed(1)
                      : 0}h
                  </p>
                </div>
                <div className="bg-gray-50 rounded-xl p-3 text-center">
                  <p className="text-xs text-gray-500">Late Rate</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {records.length > 0
                      ? Math.round(records.filter(r => r.isLate).length / records.length * 100)
                      : 0}%
                  </p>
                </div>
              </div>
            </CardBody>
          </Card>
        </div>
      )}
    </div>
  );
};

export default AdminAttendancePage;
