import React, { useState } from 'react';
import { Briefcase, Search, Filter, CheckCircle, Clock, AlertCircle, TrendingUp, Tag } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useWorkStore } from '../../store/workStore';
import Card, { CardBody, CardHeader } from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import { getStatusColor, getPriorityColor } from '../../utils/helpers';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const AdminWorkPage = () => {
  const { users } = useAuthStore();
  const { tasks, updateTask } = useWorkStore();
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterEmployee, setFilterEmployee] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const employees = users.filter(u => u.role === 'employee');

  const filtered = tasks.filter(t => {
    if (selectedDate && t.date !== selectedDate) return false;
    if (filterStatus !== 'all' && t.status !== filterStatus) return false;
    if (filterEmployee !== 'all' && String(t.employeeId) !== filterEmployee) return false;
    if (filterPriority !== 'all' && t.priority !== filterPriority) return false;
    if (search && !t.title.toLowerCase().includes(search.toLowerCase()) &&
        !t.employeeName?.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  // Stats
  const dateTasks = tasks.filter(t => t.date === selectedDate);
  const stats = {
    total: dateTasks.length,
    completed: dateTasks.filter(t => t.status === 'completed').length,
    inProgress: dateTasks.filter(t => t.status === 'in_progress').length,
    pending: dateTasks.filter(t => t.status === 'pending').length,
  };

  // Productivity by employee
  const empProductivity = employees.map(emp => {
    const empTasks = dateTasks.filter(t => t.employeeId === emp.id);
    const completed = empTasks.filter(t => t.status === 'completed').length;
    return {
      name: emp.fullName.split(' ')[0],
      total: empTasks.length,
      completed,
      productivity: empTasks.length > 0 ? Math.round((completed / empTasks.length) * 100) : 0,
    };
  }).filter(e => e.total > 0);

  // Status distribution
  const statusDist = [
    { name: 'Completed', value: stats.completed, color: '#10b981' },
    { name: 'In Progress', value: stats.inProgress, color: '#8b5cf6' },
    { name: 'Pending', value: stats.pending, color: '#f59e0b' },
  ].filter(d => d.value > 0);

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Tasks', value: stats.total, color: 'bg-gray-50 border-gray-200 text-gray-900' },
          { label: 'Completed', value: stats.completed, color: 'bg-emerald-50 border-emerald-200 text-emerald-800' },
          { label: 'In Progress', value: stats.inProgress, color: 'bg-violet-50 border-violet-200 text-violet-800' },
          { label: 'Pending', value: stats.pending, color: 'bg-amber-50 border-amber-200 text-amber-800' },
        ].map(s => (
          <div key={s.label} className={`${s.color} border rounded-2xl p-4`}>
            <p className="text-xs text-gray-500 font-medium">{s.label}</p>
            <p className={`text-3xl font-bold mt-1`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <TrendingUp size={16} className="text-violet-600" />
              Productivity by Employee
            </h3>
          </CardHeader>
          <CardBody>
            {empProductivity.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={empProductivity}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }}
                    formatter={(v) => [`${v}%`, 'Productivity']}
                  />
                  <Bar dataKey="productivity" fill="#8b5cf6" radius={[6, 6, 0, 0]} name="Completion %" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center h-40 text-gray-400">
                <Briefcase size={28} className="mb-2" />
                <p className="text-sm">No task data for selected date</p>
              </div>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <CheckCircle size={16} className="text-emerald-600" />
              Task Status Distribution
            </h3>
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
            ) : (
              <div className="flex flex-col items-center justify-center h-40 text-gray-400">
                <CheckCircle size={28} className="mb-2" />
                <p className="text-sm">No data available</p>
              </div>
            )}
          </CardBody>
        </Card>
      </div>

      {/* Task Table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between flex-wrap">
            <h3 className="font-semibold text-gray-900">All Tasks Monitor</h3>
            <div className="flex flex-wrap gap-3">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search tasks or employee..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-violet-500 w-56"
                />
              </div>
              <input
                type="date"
                value={selectedDate}
                onChange={e => setSelectedDate(e.target.value)}
                className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-violet-500"
              />
              <select
                value={filterEmployee}
                onChange={e => setFilterEmployee(e.target.value)}
                className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-violet-500"
              >
                <option value="all">All Employees</option>
                {employees.map(e => (
                  <option key={e.id} value={String(e.id)}>{e.fullName}</option>
                ))}
              </select>
              <select
                value={filterStatus}
                onChange={e => setFilterStatus(e.target.value)}
                className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-violet-500"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
              <select
                value={filterPriority}
                onChange={e => setFilterPriority(e.target.value)}
                className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-violet-500"
              >
                <option value="all">All Priority</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>
        </CardHeader>
        <CardBody className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  {['Employee', 'Task', 'Time', 'Priority', 'Status', 'Tags'].map(h => (
                    <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(task => (
                  <tr key={task.id} className="table-row-hover">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <Avatar name={task.employeeName} size="sm" />
                        <span className="text-sm text-gray-900">{task.employeeName}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <p className={`text-sm font-medium ${task.status === 'completed' ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                        {task.title}
                      </p>
                      {task.description && (
                        <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{task.description}</p>
                      )}
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Clock size={12} className="text-gray-400" />
                        {task.startTime} – {task.endTime}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <Badge className={getPriorityColor(task.priority)} size="sm">
                        {task.priority}
                      </Badge>
                    </td>
                    <td className="px-5 py-4">
                      <Badge className={getStatusColor(task.status)} size="sm">
                        {task.status === 'in_progress' ? 'In Progress' : task.status.charAt(0).toUpperCase() + task.status.slice(1)}
                      </Badge>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1">
                        {task.tags?.slice(0, 2).map(tag => (
                          <span key={tag} className="px-1.5 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full">#{tag}</span>
                        ))}
                        {task.tags?.length > 2 && (
                          <span className="text-xs text-gray-400">+{task.tags.length - 2}</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="text-center py-16">
                <Briefcase size={28} className="text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 text-sm">No tasks found for selected filters</p>
              </div>
            )}
          </div>
        </CardBody>
      </Card>
    </div>
  );
};

export default AdminWorkPage;
