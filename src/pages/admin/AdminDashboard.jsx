import React, { useEffect, useState } from 'react';
import {
  Users, Clock, Calendar, Briefcase, TrendingUp, UserCheck,
  UserX, AlertCircle, CheckCircle, Coffee, Timer, Bell
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useAttendanceStore, getISTDateString } from '../../store/attendanceStore';
import { useLeaveStore } from '../../store/leaveStore';
import { useWorkStore } from '../../store/workStore';
import StatCard from '../../components/ui/StatCard';
import Card, { CardBody, CardHeader } from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import { getStatusColor, formatTimeIST, formatSecondsToHM, getRelativeTime } from '../../utils/helpers';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, BarChart, Bar
} from 'recharts';

const AdminDashboard = () => {
  const { users = [] } = useAuthStore();
  const { records, getTodayStats } = useAttendanceStore();
  const { leaves } = useLeaveStore();
  const { tasks } = useWorkStore();

  const employees = users.filter(u => u.role === 'employee');
  const activeEmployees = employees.filter(u => u.status === 'active');
  const pendingApprovals = employees.filter(u => u.status === 'pending');

  const todayRecords = getTodayStats();
  const todayWorking = todayRecords.filter(r => r.status === 'working');
  const todayBreak = todayRecords.filter(r => r.status === 'on_break');
  const todayOut = todayRecords.filter(r => r.status === 'logged_out');
  const todayLate = todayRecords.filter(r => r.isLate);
  const todayNotIn = activeEmployees.filter(e => !todayRecords.find(r => r.employeeId === e.id));

  const pendingLeaves = leaves.filter(l => l.status === 'pending');
  const todayTasks = tasks.filter(t => t.date === getISTDateString());
  const completedTasks = todayTasks.filter(t => t.status === 'completed');

  // Weekly attendance chart data
  const today = new Date();
  const weeklyData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (6 - i));
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const dayRecords = records.filter(r => r.date === dateStr);
    const present = dayRecords.length;
    const late = dayRecords.filter(r => r.isLate).length;
    return {
      day: d.toLocaleDateString('en-IN', { weekday: 'short' }),
      present,
      absent: Math.max(0, activeEmployees.length - present),
      late,
    };
  });

  // Attendance distribution pie chart
  const attendanceDistrib = [
    { name: 'Working', value: todayWorking.length, color: '#10b981' },
    { name: 'On Break', value: todayBreak.length, color: '#f59e0b' },
    { name: 'Logged Out', value: todayOut.length, color: '#6b7280' },
    { name: 'Not In', value: todayNotIn.length, color: '#ef4444' },
  ].filter(d => d.value > 0);

  // Leave stats pie
  const leaveStats = [
    { name: 'Pending', value: leaves.filter(l => l.status === 'pending').length, color: '#f59e0b' },
    { name: 'Approved', value: leaves.filter(l => l.status === 'approved').length, color: '#10b981' },
    { name: 'Rejected', value: leaves.filter(l => l.status === 'rejected').length, color: '#ef4444' },
  ].filter(d => d.value > 0);

  const recentActivities = todayRecords
    .sort((a, b) => new Date(b.loginTime) - new Date(a.loginTime))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-gray-900 to-violet-900 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 opacity-10">
          <div className="w-64 h-64 bg-white rounded-full -translate-y-20 translate-x-20" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Admin Dashboard 🛡️</h1>
            <p className="text-gray-300 mt-1">
              {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}
            </p>
          </div>
          <div className="flex gap-3">
            {pendingApprovals.length > 0 && (
              <Link to="/admin/employees" className="flex items-center gap-2 px-4 py-2 bg-amber-500 text-white rounded-xl text-sm font-medium hover:bg-amber-600 transition-colors">
                <AlertCircle size={16} />
                {pendingApprovals.length} Pending Approval{pendingApprovals.length > 1 ? 's' : ''}
              </Link>
            )}
            {pendingLeaves.length > 0 && (
              <Link to="/admin/leave" className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-xl text-sm font-medium hover:bg-blue-600 transition-colors">
                <Calendar size={16} />
                {pendingLeaves.length} Leave Request{pendingLeaves.length > 1 ? 's' : ''}
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Employees" value={employees.length} subtitle={`${activeEmployees.length} active`} icon={<Users size={20} />} color="violet" to="/admin/employees" />
        <StatCard title="Present Today" value={todayRecords.length} subtitle={`of ${activeEmployees.length} active`} icon={<UserCheck size={20} />} color="emerald" to="/admin/attendance" />
        <StatCard title="Late Today" value={todayLate.length} subtitle="After 9:15 AM" icon={<AlertCircle size={20} />} color="amber" to="/admin/attendance" />
        <StatCard title="Pending Leaves" value={pendingLeaves.length} subtitle="Awaiting review" icon={<Calendar size={20} />} color="blue" to="/admin/leave" />
      </div>

      {/* Today's Status Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Link to="/admin/attendance" className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 block hover:no-underline hover:shadow-md transition-all">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
            <span className="text-sm font-medium text-emerald-700">Currently Working</span>
          </div>
          <p className="text-3xl font-bold text-emerald-800">{todayWorking.length}</p>
          <p className="text-xs text-emerald-600 mt-1">Active right now</p>
        </Link>
        <Link to="/admin/attendance" className="bg-amber-50 border border-amber-200 rounded-2xl p-4 block hover:no-underline hover:shadow-md transition-all">
          <div className="flex items-center gap-2 mb-2">
            <Coffee size={14} className="text-amber-600" />
            <span className="text-sm font-medium text-amber-700">On Break</span>
          </div>
          <p className="text-3xl font-bold text-amber-800">{todayBreak.length}</p>
          <p className="text-xs text-amber-600 mt-1">Taking break</p>
        </Link>
        <Link to="/admin/attendance" className="bg-gray-50 border border-gray-200 rounded-2xl p-4 block hover:no-underline hover:shadow-md transition-all">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle size={14} className="text-gray-600" />
            <span className="text-sm font-medium text-gray-700">Logged Out</span>
          </div>
          <p className="text-3xl font-bold text-gray-800">{todayOut.length}</p>
          <p className="text-xs text-gray-600 mt-1">Done for today</p>
        </Link>
        <Link to="/admin/attendance" className="bg-red-50 border border-red-200 rounded-2xl p-4 block hover:no-underline hover:shadow-md transition-all">
          <div className="flex items-center gap-2 mb-2">
            <UserX size={14} className="text-red-600" />
            <span className="text-sm font-medium text-red-700">Not In Yet</span>
          </div>
          <p className="text-3xl font-bold text-red-800">{todayNotIn.length}</p>
          <p className="text-xs text-red-600 mt-1">Haven't clocked in</p>
        </Link>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Attendance Chart */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <TrendingUp size={16} className="text-violet-600" />
                Weekly Attendance Overview
              </h3>
            </CardHeader>
            <CardBody>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={weeklyData}>
                  <defs>
                    <linearGradient id="presentGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="lateGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }} />
                  <Area type="monotone" dataKey="present" stroke="#8b5cf6" fill="url(#presentGrad)" strokeWidth={2} name="Present" />
                  <Area type="monotone" dataKey="late" stroke="#f59e0b" fill="url(#lateGrad)" strokeWidth={2} name="Late" />
                </AreaChart>
              </ResponsiveContainer>
            </CardBody>
          </Card>
        </div>

        {/* Today's Distribution Pie */}
        <Card>
          <CardHeader>
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <Clock size={16} className="text-blue-600" />
              Today's Status
            </h3>
          </CardHeader>
          <CardBody>
            {attendanceDistrib.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={attendanceDistrib}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {attendanceDistrib.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center h-40 text-gray-400">
                <Clock size={32} className="mb-2" />
                <p className="text-sm">No data for today</p>
              </div>
            )}
          </CardBody>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">Recent Attendance Activity</h3>
              <Link to="/admin/attendance" className="text-xs text-violet-600 font-medium hover:text-violet-700">View All</Link>
            </div>
          </CardHeader>
          <CardBody className="p-0">
            <div className="divide-y divide-gray-50">
              {recentActivities.length > 0 ? recentActivities.map(record => (
                <div key={record.id} className="flex items-center gap-3 px-5 py-3">
                  <Avatar name={record.employeeName} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{record.employeeName}</p>
                    <p className="text-xs text-gray-500">Logged in at {formatTimeIST(record.loginTime)}</p>
                  </div>
                  <Badge className={getStatusColor(record.status)} size="sm">
                    {record.status === 'working' ? 'Working' : record.status === 'on_break' ? 'Break' : 'Out'}
                  </Badge>
                </div>
              )) : (
                <div className="text-center py-8 text-gray-400 text-sm">No activity today</div>
              )}
            </div>
          </CardBody>
        </Card>

        {/* Pending Approvals & Leaves */}
        <div className="space-y-4">
          {/* Pending Employee Approvals */}
          {pendingApprovals.length > 0 && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                    <UserCheck size={16} className="text-amber-600" />
                    Pending Approvals ({pendingApprovals.length})
                  </h3>
                  <Link to="/admin/employees" className="text-xs text-violet-600 font-medium">Manage</Link>
                </div>
              </CardHeader>
              <CardBody className="pt-0">
                <div className="space-y-2">
                  {pendingApprovals.slice(0, 3).map(emp => (
                    <div key={emp.id} className="flex items-center gap-3 p-3 bg-amber-50 border border-amber-100 rounded-xl">
                      <Avatar name={emp.fullName} size="sm" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{emp.fullName}</p>
                        <p className="text-xs text-gray-500">{emp.email}</p>
                      </div>
                      <Badge className="bg-amber-100 text-amber-700 border-amber-200" size="sm">Pending</Badge>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>
          )}

          {/* Pending Leaves */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <Calendar size={16} className="text-blue-600" />
                  Recent Leave Requests
                </h3>
                <Link to="/admin/leave" className="text-xs text-violet-600 font-medium">Review All</Link>
              </div>
            </CardHeader>
            <CardBody className="p-0">
              <div className="divide-y divide-gray-50">
                {leaves.filter(l => l.status === 'pending').slice(0, 4).map(leave => (
                  <div key={leave.id} className="flex items-center gap-3 px-5 py-3">
                    <Avatar name={leave.employeeName} size="sm" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">{leave.employeeName}</p>
                      <p className="text-xs text-gray-500">{leave.leaveType} · {leave.days} day{leave.days > 1 ? 's' : ''}</p>
                    </div>
                    <Badge className="bg-amber-100 text-amber-700 border-amber-200" size="sm">Pending</Badge>
                  </div>
                ))}
                {leaves.filter(l => l.status === 'pending').length === 0 && (
                  <div className="text-center py-6 text-gray-400 text-sm">No pending leave requests</div>
                )}
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
