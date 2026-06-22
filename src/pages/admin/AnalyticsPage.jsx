import React, { useState } from 'react';
import {
  TrendingUp, Users, Clock, Calendar, Briefcase, Award,
  ArrowUp, ArrowDown, Activity
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useAttendanceStore } from '../../store/attendanceStore';
import { useLeaveStore } from '../../store/leaveStore';
import { useWorkStore } from '../../store/workStore';
import Card, { CardBody, CardHeader } from '../../components/ui/Card';
import StatCard from '../../components/ui/StatCard';
import Avatar from '../../components/ui/Avatar';
import Badge from '../../components/ui/Badge';
import { formatSecondsToHM, getStatusColor } from '../../utils/helpers';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  Legend, ComposedChart
} from 'recharts';

const AnalyticsPage = () => {
  const { users } = useAuthStore();
  const { records } = useAttendanceStore();
  const { leaves } = useLeaveStore();
  const { tasks } = useWorkStore();
  const [period, setPeriod] = useState('30');

  const employees = users.filter(u => u.role === 'employee' && u.status === 'active');

  // ── Employee Performance Summary ──────────────────────────────────────────
  const empPerformance = employees.map(emp => {
    const empRecords = records.filter(r => r.employeeId === emp.id);
    const empTasks = tasks.filter(t => t.employeeId === emp.id);
    const empLeaves = leaves.filter(l => l.employeeId === emp.id && l.status === 'approved');

    const avgWorkSecs = empRecords.length > 0
      ? empRecords.reduce((acc, r) => acc + (r.effectiveWorkSeconds || 0), 0) / empRecords.length
      : 0;

    const lateCount = empRecords.filter(r => r.isLate).length;
    const lateRate = empRecords.length > 0 ? (lateCount / empRecords.length) * 100 : 0;
    const attendanceRate = Math.min(Math.round((empRecords.length / 22) * 100), 100);
    const taskCompletion = empTasks.length > 0
      ? Math.round((empTasks.filter(t => t.status === 'completed').length / empTasks.length) * 100)
      : 0;

    const avgWorkHours = avgWorkSecs / 3600;
    const performanceScore = Math.round(
      (attendanceRate * 0.4) +
      (Math.min((avgWorkHours / 8) * 100, 100) * 0.4) +
      (taskCompletion * 0.2)
    );

    return {
      ...emp,
      presentDays: empRecords.length,
      leaveDays: empLeaves.reduce((acc, l) => acc + l.days, 0),
      avgWorkHours: +avgWorkHours.toFixed(1),
      lateCount,
      lateRate: Math.round(lateRate),
      taskCompletion,
      attendanceRate,
      performanceScore: Math.min(performanceScore, 100),
      totalTasks: empTasks.length,
    };
  }).sort((a, b) => b.performanceScore - a.performanceScore);

  // ── Trend Data ─────────────────────────────────────────────────────────────
  const days = parseInt(period);
  const today = new Date();
  const trendData = Array.from({ length: Math.min(days, 30) }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (Math.min(days, 30) - 1 - i));
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const dayRecords = records.filter(r => r.date === dateStr);
    const avgHours = dayRecords.length > 0
      ? +(dayRecords.reduce((acc, r) => acc + (r.effectiveWorkSeconds || 0), 0) / dayRecords.length / 3600).toFixed(1)
      : 0;
    return {
      date: d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
      present: dayRecords.length,
      late: dayRecords.filter(r => r.isLate).length,
      avgHours,
    };
  });

  // ── Department Stats ───────────────────────────────────────────────────────
  const deptStats = [...new Set(employees.map(e => e.department))].map(dept => {
    const deptEmps = employees.filter(e => e.department === dept);
    const deptRecords = records.filter(r => deptEmps.find(e => e.id === r.employeeId));
    const avgAttendance = deptEmps.length > 0
      ? Math.round(deptRecords.length / deptEmps.length)
      : 0;
    return { dept, count: deptEmps.length, avgAttendance };
  });

  // ── Totals ─────────────────────────────────────────────────────────────────
  const totalRecords = records.length;
  const avgWorkHoursAll = totalRecords > 0
    ? +(records.reduce((acc, r) => acc + (r.effectiveWorkSeconds || 0), 0) / totalRecords / 3600).toFixed(1)
    : 0;
  const overallLateRate = totalRecords > 0 ? Math.round((records.filter(r => r.isLate).length / totalRecords) * 100) : 0;
  const overallAttendance = employees.length > 0
    ? Math.min(Math.round((records.length / (employees.length * 22)) * 100), 100)
    : 0;

  const perfBadge = (score) => {
    if (score >= 85) return <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200" size="sm">⭐ Excellent</Badge>;
    if (score >= 70) return <Badge className="bg-blue-100 text-blue-700 border-blue-200" size="sm">👍 Good</Badge>;
    if (score >= 50) return <Badge className="bg-amber-100 text-amber-700 border-amber-200" size="sm">⚠️ Average</Badge>;
    return <Badge className="bg-red-100 text-red-700 border-red-200" size="sm">⚡ Needs Improvement</Badge>;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Performance Analytics</h2>
          <p className="text-gray-500 text-sm">Comprehensive insights into workforce performance</p>
        </div>
        <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
          {[
            { key: '7', label: '7 Days' },
            { key: '14', label: '14 Days' },
            { key: '30', label: '30 Days' },
          ].map(p => (
            <button
              key={p.key}
              onClick={() => setPeriod(p.key)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${period === p.key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Overall Attendance" value={`${overallAttendance}%`} subtitle="This month" icon={<Users size={20} />} color="violet" to="/admin/attendance" />
        <StatCard title="Avg Work Hours" value={`${avgWorkHoursAll}h`} subtitle="Per employee/day" icon={<Clock size={20} />} color="blue" to="/admin/work" />
        <StatCard title="Late Arrival Rate" value={`${overallLateRate}%`} subtitle="After 9:15 AM" icon={<Activity size={20} />} color="amber" to="/admin/attendance" />
        <StatCard title="Active Employees" value={employees.length} subtitle="Currently active" icon={<Award size={20} />} color="emerald" to="/admin/employees" />
      </div>

      {/* Trend Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <TrendingUp size={16} className="text-violet-600" />
              Attendance Trend
            </h3>
          </CardHeader>
          <CardBody>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="pGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} interval={Math.floor(trendData.length / 6)} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area type="monotone" dataKey="present" stroke="#8b5cf6" fill="url(#pGrad)" strokeWidth={2} name="Present" />
                <Area type="monotone" dataKey="late" stroke="#f59e0b" fill="#fef3c7" strokeWidth={2} name="Late" />
              </AreaChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <Clock size={16} className="text-blue-600" />
              Average Work Hours
            </h3>
          </CardHeader>
          <CardBody>
            <ResponsiveContainer width="100%" height={220}>
              <ComposedChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} interval={Math.floor(trendData.length / 6)} />
                <YAxis domain={[0, 10]} tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="avgHours" fill="#ddd6fe" name="Avg Hours" radius={[4, 4, 0, 0]} />
                <Line type="monotone" dataKey="avgHours" stroke="#8b5cf6" strokeWidth={2} dot={false} name="Trend" />
              </ComposedChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>
      </div>

      {/* Department Distribution */}
      {deptStats.length > 0 && (
        <Card>
          <CardHeader>
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <Briefcase size={16} className="text-indigo-600" />
              Department Overview
            </h3>
          </CardHeader>
          <CardBody>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={deptStats} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="dept" type="category" tick={{ fontSize: 11 }} width={80} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="count" fill="#8b5cf6" name="Employees" radius={[0, 4, 4, 0]} />
                <Bar dataKey="avgAttendance" fill="#10b981" name="Avg Attendance Days" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>
      )}

      {/* Employee Performance Leaderboard */}
      <Card>
        <CardHeader>
          <h3 className="font-semibold text-gray-900 flex items-center gap-2">
            <Award size={16} className="text-amber-500" />
            Employee Performance Leaderboard
          </h3>
        </CardHeader>
        <CardBody className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-3">Rank</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-3">Employee</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-3">Attendance</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-3">Avg Hours</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-3">Late Rate</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-3">Tasks Done</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-3">Score</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-3">Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {empPerformance.map((emp, idx) => (
                  <tr key={emp.id} className={`table-row-hover ${idx === 0 ? 'bg-amber-50/30' : ''}`}>
                    <td className="px-6 py-4">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold ${
                        idx === 0 ? 'bg-amber-400 text-white' :
                        idx === 1 ? 'bg-gray-400 text-white' :
                        idx === 2 ? 'bg-orange-400 text-white' :
                        'bg-gray-100 text-gray-600'
                      }`}>
                        {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : idx + 1}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar name={emp.fullName} size="sm" />
                        <div>
                          <p className="text-sm font-medium text-gray-900">{emp.fullName}</p>
                          <p className="text-xs text-gray-500">{emp.department}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{emp.attendanceRate}%</span>
                        <div className="w-16 h-1.5 bg-gray-100 rounded-full">
                          <div className="h-full bg-violet-500 rounded-full" style={{ width: `${emp.attendanceRate}%` }} />
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">{emp.avgWorkHours}h</td>
                    <td className="px-6 py-4">
                      <span className={`text-sm font-medium ${emp.lateRate > 20 ? 'text-red-600' : emp.lateRate > 10 ? 'text-amber-600' : 'text-emerald-600'}`}>
                        {emp.lateRate}%
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">{emp.taskCompletion}%</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-gray-900">{emp.performanceScore}</span>
                        <span className="text-xs text-gray-400">/100</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">{perfBadge(emp.performanceScore)}</td>
                  </tr>
                ))}
                {empPerformance.length === 0 && (
                  <tr>
                    <td colSpan={8} className="text-center py-12 text-gray-400">No employee data available</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardBody>
      </Card>
    </div>
  );
};

export default AnalyticsPage;
