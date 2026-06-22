import React, { useState } from 'react';
import {
  Users, Search, Filter, UserCheck, UserX, Edit3, Eye,
  Mail, Briefcase, Building2, Calendar, Plus, CheckCircle, XCircle
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import Card, { CardBody, CardHeader } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import Modal from '../../components/ui/Modal';
import Input, { Select } from '../../components/ui/Input';
import { getStatusColor, formatDate } from '../../utils/helpers';
import toast from 'react-hot-toast';

const DEPARTMENTS = ['Engineering', 'Design', 'Marketing', 'HR', 'Finance', 'Management', 'Operations', 'Sales'];
const POSITIONS = ['Software Engineer', 'Senior Developer', 'UI/UX Designer', 'Marketing Manager', 'HR Executive', 'Financial Analyst', 'Team Lead', 'Manager'];

const EmployeeCard = ({ employee, onApprove, onReject, onActivate, onDeactivate, onEdit, onView }) => {
  const statusConf = {
    active: { dot: 'bg-emerald-500', badge: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
    pending: { dot: 'bg-amber-500', badge: 'bg-amber-100 text-amber-700 border-amber-200' },
    inactive: { dot: 'bg-red-500', badge: 'bg-red-100 text-red-700 border-red-200' },
  };
  const conf = statusConf[employee.status] || statusConf.inactive;

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-5 hover:border-violet-300 hover:shadow-md transition-all duration-200">
      <div className="flex items-start gap-4">
        <div className="relative flex-shrink-0">
          <Avatar name={employee.fullName} size="lg" />
          <span className={`absolute bottom-0 right-0 w-3 h-3 ${conf.dot} rounded-full ring-2 ring-white`} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-semibold text-gray-900">{employee.fullName}</h3>
              <p className="text-sm text-gray-500">{employee.position}</p>
            </div>
            <Badge className={conf.badge} size="sm">
              {employee.status.charAt(0).toUpperCase() + employee.status.slice(1)}
            </Badge>
          </div>
          <div className="mt-2 space-y-1">
            <p className="text-xs text-gray-500 flex items-center gap-1.5">
              <Mail size={11} />
              {employee.email}
            </p>
            <p className="text-xs text-gray-500 flex items-center gap-1.5">
              <Building2 size={11} />
              {employee.department}
            </p>
            <p className="text-xs text-gray-500 flex items-center gap-1.5">
              <Calendar size={11} />
              Joined {formatDate(employee.joinDate)}
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-100">
        <button
          onClick={() => onView(employee)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
        >
          <Eye size={12} /> View
        </button>
        <button
          onClick={() => onEdit(employee)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
        >
          <Edit3 size={12} /> Edit
        </button>
        {employee.status === 'pending' && (
          <>
            <button
              onClick={() => onApprove(employee.id)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors"
            >
              <CheckCircle size={12} /> Approve
            </button>
            <button
              onClick={() => onReject(employee.id)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
            >
              <XCircle size={12} /> Reject
            </button>
          </>
        )}
        {employee.status === 'active' && (
          <button
            onClick={() => onDeactivate(employee.id)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
          >
            <UserX size={12} /> Deactivate
          </button>
        )}
        {employee.status === 'inactive' && (
          <button
            onClick={() => onActivate(employee.id)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors"
          >
            <UserCheck size={12} /> Activate
          </button>
        )}
      </div>
    </div>
  );
};

const EditEmployeeModal = ({ employee, onClose, onSave }) => {
  const [form, setForm] = useState({
    fullName: employee.fullName,
    department: employee.department,
    position: employee.position,
    status: employee.status,
  });

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center gap-4 pb-4 border-b border-gray-100">
        <Avatar name={employee.fullName} size="lg" />
        <div>
          <h4 className="font-semibold text-gray-900">{employee.fullName}</h4>
          <p className="text-sm text-gray-500">{employee.email}</p>
        </div>
      </div>
      <Input
        label="Full Name"
        value={form.fullName}
        onChange={e => setForm({ ...form, fullName: e.target.value })}
      />
      <Select label="Department" value={form.department} onChange={e => setForm({ ...form, department: e.target.value })}>
        {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
      </Select>
      <Select label="Position" value={form.position} onChange={e => setForm({ ...form, position: e.target.value })}>
        {POSITIONS.map(p => <option key={p} value={p}>{p}</option>)}
      </Select>
      <Select label="Status" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
        <option value="active">Active</option>
        <option value="inactive">Inactive</option>
        <option value="pending">Pending</option>
      </Select>
      <div className="flex justify-end gap-3 pt-2">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button onClick={() => { onSave(employee.id, form); onClose(); }}>Save Changes</Button>
      </div>
    </div>
  );
};

const ViewEmployeeModal = ({ employee }) => (
  <div className="p-6 space-y-4">
    <div className="flex flex-col items-center gap-3 pb-6 border-b border-gray-100">
      <Avatar name={employee.fullName} size="2xl" />
      <div className="text-center">
        <h3 className="text-xl font-bold text-gray-900">{employee.fullName}</h3>
        <p className="text-gray-500">{employee.position}</p>
        <Badge className={getStatusColor(employee.status)} size="md">{employee.status}</Badge>
      </div>
    </div>
    <div className="grid grid-cols-2 gap-4">
      {[
        { label: 'Email', value: employee.email, icon: Mail },
        { label: 'Department', value: employee.department, icon: Building2 },
        { label: 'Position', value: employee.position, icon: Briefcase },
        { label: 'Join Date', value: formatDate(employee.joinDate), icon: Calendar },
        { label: 'Role', value: employee.role, icon: Users },
        { label: 'Status', value: employee.status, icon: UserCheck },
      ].map(item => (
        <div key={item.label} className="bg-gray-50 rounded-xl p-3">
          <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-1">
            <item.icon size={11} />
            {item.label}
          </div>
          <p className="text-sm font-medium text-gray-900 capitalize">{item.value}</p>
        </div>
      ))}
    </div>
  </div>
);

const EmployeesPage = () => {
  const { users, updateUserStatus, updateUser } = useAuthStore();
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDept, setFilterDept] = useState('all');
  const [viewMode, setViewMode] = useState('grid'); // grid | table
  const [editEmployee, setEditEmployee] = useState(null);
  const [viewEmployee, setViewEmployee] = useState(null);

  const employees = users.filter(u => u.role === 'employee');

  const filtered = employees.filter(e => {
    if (filterStatus !== 'all' && e.status !== filterStatus) return false;
    if (filterDept !== 'all' && e.department !== filterDept) return false;
    if (search && !e.fullName.toLowerCase().includes(search.toLowerCase()) &&
        !e.email.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const stats = {
    total: employees.length,
    active: employees.filter(e => e.status === 'active').length,
    pending: employees.filter(e => e.status === 'pending').length,
    inactive: employees.filter(e => e.status === 'inactive').length,
  };

  const handleApprove = (id) => {
    updateUserStatus(id, 'active');
    toast.success('✅ Employee account approved and activated!');
  };
  const handleReject = (id) => {
    updateUserStatus(id, 'inactive');
    toast.error('Employee account rejected.');
  };
  const handleActivate = (id) => {
    updateUserStatus(id, 'active');
    toast.success('Employee account activated!');
  };
  const handleDeactivate = (id) => {
    updateUserStatus(id, 'inactive');
    toast('Employee account deactivated.', { icon: '⚠️' });
  };
  const handleSaveEdit = (id, updates) => {
    updateUser(id, updates);
    toast.success('Employee details updated!');
  };

  const departments = [...new Set(employees.map(e => e.department))];

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total', value: stats.total, color: 'bg-gray-50 border-gray-200', textColor: 'text-gray-900' },
          { label: 'Active', value: stats.active, color: 'bg-emerald-50 border-emerald-200', textColor: 'text-emerald-800' },
          { label: 'Pending', value: stats.pending, color: 'bg-amber-50 border-amber-200', textColor: 'text-amber-800' },
          { label: 'Inactive', value: stats.inactive, color: 'bg-red-50 border-red-200', textColor: 'text-red-800' },
        ].map(s => (
          <div key={s.label} className={`${s.color} border rounded-2xl p-4`}>
            <p className="text-xs text-gray-500 font-medium">{s.label} Employees</p>
            <p className={`text-3xl font-bold ${s.textColor} mt-1`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Controls */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between flex-wrap">
            <div className="flex flex-wrap gap-3 items-center">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search employees..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100 w-56"
                />
              </div>
              <select
                value={filterStatus}
                onChange={e => setFilterStatus(e.target.value)}
                className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-violet-500"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="pending">Pending</option>
                <option value="inactive">Inactive</option>
              </select>
              <select
                value={filterDept}
                onChange={e => setFilterDept(e.target.value)}
                className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-violet-500"
              >
                <option value="all">All Departments</option>
                {departments.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="flex gap-2">
              <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
                <button onClick={() => setViewMode('grid')} className={`p-1.5 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-white shadow-sm' : 'text-gray-500'}`}>
                  <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor"><rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/></svg>
                </button>
                <button onClick={() => setViewMode('table')} className={`p-1.5 rounded-md transition-colors ${viewMode === 'table' ? 'bg-white shadow-sm' : 'text-gray-500'}`}>
                  <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
                </button>
              </div>
            </div>
          </div>
        </CardHeader>

        <CardBody>
          <p className="text-sm text-gray-500 mb-4">Showing <strong>{filtered.length}</strong> of {employees.length} employees</p>

          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map(emp => (
                <EmployeeCard
                  key={emp.id}
                  employee={emp}
                  onApprove={handleApprove}
                  onReject={handleReject}
                  onActivate={handleActivate}
                  onDeactivate={handleDeactivate}
                  onEdit={setEditEmployee}
                  onView={setViewEmployee}
                />
              ))}
              {filtered.length === 0 && (
                <div className="col-span-3 text-center py-16 text-gray-400">
                  <Users size={32} className="mx-auto mb-3" />
                  <p>No employees found</p>
                </div>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    {['Employee', 'Department', 'Position', 'Status', 'Joined', 'Actions'].map(h => (
                      <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.map(emp => (
                    <tr key={emp.id} className="table-row-hover">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar name={emp.fullName} size="sm" />
                          <div>
                            <p className="text-sm font-medium text-gray-900">{emp.fullName}</p>
                            <p className="text-xs text-gray-500">{emp.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">{emp.department}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{emp.position}</td>
                      <td className="px-4 py-3">
                        <Badge className={getStatusColor(emp.status)} size="sm">
                          {emp.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">{formatDate(emp.joinDate)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button onClick={() => setViewEmployee(emp)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"><Eye size={14} /></button>
                          <button onClick={() => setEditEmployee(emp)} className="p-1.5 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg transition-colors"><Edit3 size={14} /></button>
                          {emp.status === 'pending' && (
                            <>
                              <button onClick={() => handleApprove(emp.id)} className="p-1.5 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"><UserCheck size={14} /></button>
                              <button onClick={() => handleReject(emp.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"><UserX size={14} /></button>
                            </>
                          )}
                          {emp.status === 'active' && (
                            <button onClick={() => handleDeactivate(emp.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"><UserX size={14} /></button>
                          )}
                          {emp.status === 'inactive' && (
                            <button onClick={() => handleActivate(emp.id)} className="p-1.5 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"><UserCheck size={14} /></button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered.length === 0 && (
                <div className="text-center py-12 text-gray-400">No employees found</div>
              )}
            </div>
          )}
        </CardBody>
      </Card>

      {/* Edit Modal */}
      <Modal isOpen={!!editEmployee} onClose={() => setEditEmployee(null)} title="Edit Employee">
        {editEmployee && (
          <EditEmployeeModal
            employee={editEmployee}
            onClose={() => setEditEmployee(null)}
            onSave={handleSaveEdit}
          />
        )}
      </Modal>

      {/* View Modal */}
      <Modal isOpen={!!viewEmployee} onClose={() => setViewEmployee(null)} title="Employee Details">
        {viewEmployee && <ViewEmployeeModal employee={viewEmployee} />}
      </Modal>
    </div>
  );
};

export default EmployeesPage;
