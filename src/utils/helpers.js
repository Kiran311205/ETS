// ─── Date & Time Helpers ──────────────────────────────────────────────────────

export const formatDate = (dateStr) => {
  if (!dateStr) return '--';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const formatDateTime = (isoStr) => {
  if (!isoStr) return '--';
  const d = new Date(isoStr);
  return d.toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true,
    timeZone: 'Asia/Kolkata',
  });
};

export const formatTimeIST = (isoStr) => {
  if (!isoStr) return '--:--';
  const d = new Date(isoStr);
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' });
};

export const formatSecondsToHM = (seconds) => {
  if (!seconds || seconds < 0) return '0h 0m';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return `${h}h ${m}m`;
};

export const formatSecondsToHMS = (seconds) => {
  if (!seconds || seconds < 0) return '00:00:00';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

export const getRelativeTime = (isoStr) => {
  if (!isoStr) return '';
  const diff = Date.now() - new Date(isoStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
};

// ─── Status Helpers ────────────────────────────────────────────────────────────

export const getStatusColor = (status) => {
  const map = {
    working: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    on_break: 'bg-amber-100 text-amber-700 border-amber-200',
    logged_out: 'bg-slate-100 text-slate-600 border-slate-200',
    active: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    pending: 'bg-amber-100 text-amber-700 border-amber-200',
    inactive: 'bg-red-100 text-red-700 border-red-200',
    approved: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    rejected: 'bg-red-100 text-red-700 border-red-200',
    completed: 'bg-blue-100 text-blue-700 border-blue-200',
    in_progress: 'bg-violet-100 text-violet-700 border-violet-200',
    late: 'bg-orange-100 text-orange-700 border-orange-200',
    early_logout: 'bg-red-100 text-red-700 border-red-200',
  };
  return map[status] || 'bg-gray-100 text-gray-600 border-gray-200';
};

export const getStatusLabel = (status) => {
  const map = {
    working: 'Working',
    on_break: 'On Break',
    logged_out: 'Logged Out',
    active: 'Active',
    pending: 'Pending',
    inactive: 'Inactive',
    approved: 'Approved',
    rejected: 'Rejected',
    completed: 'Completed',
    in_progress: 'In Progress',
  };
  return map[status] || status;
};

export const getPriorityColor = (priority) => {
  const map = {
    high: 'bg-red-100 text-red-700 border-red-200',
    medium: 'bg-amber-100 text-amber-700 border-amber-200',
    low: 'bg-blue-100 text-blue-700 border-blue-200',
  };
  return map[priority] || 'bg-gray-100 text-gray-600';
};

export const getLeaveTypeColor = (type) => {
  const map = {
    sick: 'bg-red-100 text-red-700',
    casual: 'bg-blue-100 text-blue-700',
    paid: 'bg-emerald-100 text-emerald-700',
  };
  return map[type] || 'bg-gray-100 text-gray-600';
};

export const getLeaveTypeLabel = (type) => {
  const map = { sick: 'Sick Leave', casual: 'Casual Leave', paid: 'Paid Leave' };
  return map[type] || type;
};

export const getNotificationIcon = (type) => {
  const map = {
    leave_approved: '✅',
    leave_rejected: '❌',
    announcement: '📢',
    reminder: '⏰',
    task: '📋',
    system: '🔔',
  };
  return map[type] || '🔔';
};

// ─── Calculation Helpers ──────────────────────────────────────────────────────

export const calculateAttendancePercentage = (records, workingDays) => {
  if (!workingDays) return 0;
  return Math.round((records.length / workingDays) * 100);
};

export const getWorkingPercentage = (effectiveSecs) => {
  const requiredSecs = 8 * 3600;
  return Math.min(Math.round((effectiveSecs / requiredSecs) * 100), 100);
};

// ─── Misc ─────────────────────────────────────────────────────────────────────

export const getInitials = (name) => {
  if (!name) return '??';
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
};

export const getAvatarColor = (name) => {
  const colors = [
    'bg-violet-500', 'bg-blue-500', 'bg-emerald-500', 'bg-amber-500',
    'bg-rose-500', 'bg-cyan-500', 'bg-indigo-500', 'bg-pink-500',
  ];
  if (!name) return colors[0];
  const idx = name.charCodeAt(0) % colors.length;
  return colors[idx];
};
