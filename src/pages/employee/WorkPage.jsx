import React, { useState, useMemo, useEffect } from 'react';
import {
  Briefcase, Plus, Edit3, Trash2, CheckCircle, Clock, AlertCircle,
  Tag, ChevronDown, ChevronUp, ChevronLeft, ChevronRight, Search, Calendar,
  Sparkles, TrendingUp, TrendingDown, Hourglass, PartyPopper,
  SunMedium, Sunset, Moon, ListFilter, ArrowUpDown
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useWorkStore } from '../../store/workStore';
import { useAttendanceStore } from '../../store/attendanceStore';
import Card, { CardBody, CardHeader } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import Input, { Textarea, Select } from '../../components/ui/Input';
import { getStatusColor, getPriorityColor } from '../../utils/helpers';
import toast from 'react-hot-toast';



// ---------- date helpers (avoid timezone drift from toISOString) ----------
const pad2 = (n) => String(n).padStart(2, '0');
const formatDateStr = (date) => `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
const parseDateStr = (str) => {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d);
};
const addDays = (str, n) => {
  const dt = parseDateStr(str);
  dt.setDate(dt.getDate() + n);
  return formatDateStr(dt);
};
const todayStr = () => formatDateStr(new Date());
const nowTimeStr = () => {
  const n = new Date();
  return `${pad2(n.getHours())}:${pad2(n.getMinutes())}`;
};
const minutesOf = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};
const durationMinutes = (task) => {
  const mins = minutesOf(task.endTime) - minutesOf(task.startTime);
  return mins > 0 ? mins : 0;
};
const formatHours = (mins) => {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
};
const friendlyDate = (str, todaysStr) => {
  if (str === todaysStr) return 'Today';
  if (str === addDays(todaysStr, -1)) return 'Yesterday';
  if (str === addDays(todaysStr, 1)) return 'Tomorrow';
  return parseDateStr(str).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
};
const minutesUntil = (hhmm) => minutesOf(hhmm) - minutesOf(nowTimeStr());

// ---------- task form ----------
const TaskForm = ({ initial, onSubmit, onClose }) => {
  const [form, setForm] = useState(initial || {
    title: '', description: '', date: todayStr(), startTime: '09:00', endTime: '10:00',
    status: 'pending', priority: 'medium', tags: '',
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Title is required';
    if (!form.date) e.date = 'Date is required';
    if (form.date && form.date !== todayStr()) e.date = 'Cannot add/edit tasks for previous or future dates';
    if (!form.startTime) e.startTime = 'Start time required';
    if (!form.endTime) e.endTime = 'End time required';
    if (form.startTime && form.endTime && form.endTime <= form.startTime) e.endTime = 'End time must be after start time';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    const tags = form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [];
    onSubmit({ ...form, tags });
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 space-y-4">
      <Input
        id="title"
        label="Task Title"
        value={form.title}
        onChange={e => setForm({ ...form, title: e.target.value })}
        placeholder="e.g. Design landing page mockup"
        error={errors.title}
        required
      />
      <Textarea
        id="description"
        label="Description"
        value={form.description}
        onChange={e => setForm({ ...form, description: e.target.value })}
        placeholder="Describe what you worked on..."
        rows={3}
      />
      <div className="grid grid-cols-3 gap-4">
        <Input
          id="date"
          label="Date"
          type="date"
          value={form.date}
          min={todayStr()}
          max={todayStr()}
          onChange={e => setForm({ ...form, date: e.target.value })}
          error={errors.date}
          required
        />
        <Input
          id="startTime"
          label="Start Time"
          type="time"
          value={form.startTime}
          onChange={e => setForm({ ...form, startTime: e.target.value })}
          error={errors.startTime}
          required
        />
        <Input
          id="endTime"
          label="End Time"
          type="time"
          value={form.endTime}
          onChange={e => setForm({ ...form, endTime: e.target.value })}
          error={errors.endTime}
          required
        />
      </div>

      <Input
        label="Tags (comma separated)"
        value={form.tags}
        onChange={e => setForm({ ...form, tags: e.target.value })}
        placeholder="design, frontend, review"
        icon={<Tag size={14} />}
      />
      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="submit">{initial?.id ? 'Update Task' : 'Add Task'}</Button>
      </div>
    </form>
  );
};

// ---------- single task row ----------
// ---------- single task row ----------
const TaskCard = ({ task, onEdit, onDelete, isActive, isClockedIn }) => {
  const [expanded, setExpanded] = useState(false);
  const mins = durationMinutes(task);
  const duration = mins > 0 ? formatHours(mins) : null;
  const isToday = task.date === todayStr();
  const canModify = isClockedIn && isToday;

  return (
    <div className={`relative bg-white border border-l-4 border-violet-500 rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 ${isActive ? 'ring-2 ring-violet-200' : ''}`}>
      {isActive && (
        <span className="absolute -top-2.5 left-4 bg-violet-600 text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full shadow-sm flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" /> Now
        </span>
      )}
      <div className="p-4 sm:p-5">
        <div className="flex items-start gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3">
              <h4 className="font-bold text-base tracking-tight text-gray-900">
                {task.title}
              </h4>
              <div className="flex items-center gap-1 flex-shrink-0">
                <button
                  onClick={() => canModify && onEdit(task)}
                  disabled={!canModify}
                  className={`p-1.5 rounded-lg transition-colors ${
                    !canModify
                      ? 'text-gray-300 cursor-not-allowed'
                      : 'text-gray-400 hover:text-violet-600 hover:bg-violet-50'
                  }`}
                  title={!canModify ? "Cannot edit tasks unless clocked in and for today's date" : 'Edit task'}
                >
                  <Edit3 size={14} />
                </button>
                <button
                  onClick={() => canModify && onDelete(task.id)}
                  disabled={!canModify}
                  className={`p-1.5 rounded-lg transition-colors ${
                    !canModify
                      ? 'text-gray-300 cursor-not-allowed'
                      : 'text-gray-400 hover:text-red-600 hover:bg-red-50'
                  }`}
                  title={!canModify ? "Cannot delete tasks unless clocked in and for today's date" : 'Delete task'}
                >
                  <Trash2 size={14} />
                </button>
                <button
                  onClick={() => setExpanded(!expanded)}
                  className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  title={expanded ? 'Hide description' : 'Show description'}
                >
                  {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 mt-2.5">
              <span className="text-xs font-semibold text-gray-500 bg-gray-50 border border-gray-100 px-2.5 py-1 rounded-lg flex items-center gap-1.5">
                <Clock size={12} className="text-gray-400" />
                {task.startTime} – {task.endTime}
                {duration && <span className="text-gray-400">({duration})</span>}
              </span>
            </div>

            {task.tags?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2.5">
                {task.tags.map(tag => (
                  <span key={tag} className="px-2.5 py-0.5 bg-gray-50 border border-gray-100 text-gray-500 text-xs font-medium rounded-full">
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {expanded && task.description && (
              <div className="mt-3.5 pt-3.5 border-t border-gray-100/80">
                <p className="text-sm text-gray-600 leading-relaxed font-normal whitespace-pre-wrap">{task.description}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ---------- "what's happening" focus banner ----------
const FocusBanner = ({ isToday, totalHours, onAdd, isClockedIn }) => {
  if (!isToday) return null;

  if (totalHours === 0) {
    return (
      <div className="bg-white border border-dashed border-gray-300 rounded-2xl p-5 flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-50 flex items-center justify-center">
            <Calendar size={18} className="text-violet-500" />
          </div>
          <div>
            <p className="font-bold text-gray-900">No worklogs registered for today yet</p>
            <p className="text-sm text-gray-500">
              {isClockedIn 
                ? 'Start updating your logs hour-to-hour to track your day.' 
                : 'Please clock in from the Attendance page to start logging work.'}
            </p>
          </div>
        </div>
        {isClockedIn && <Button onClick={onAdd} icon={<Plus size={16} />}>Log Work</Button>}
      </div>
    );
  }

  if (totalHours < 8) {
    return (
      <div className="bg-gradient-to-r from-violet-600 to-violet-500 rounded-2xl p-5 shadow-sm shadow-violet-100 text-white flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center flex-shrink-0">
            <Clock size={20} />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-violet-100">Work log progress</p>
            <p className="font-bold">You have logged {totalHours.toFixed(1)}h of work today</p>
            <p className="text-xs text-violet-100">Daily target is 8 hours. Keep updating your logs hour-to-hour.</p>
          </div>
        </div>
        {isClockedIn && (
          <Button 
            onClick={onAdd} 
            variant="secondary" 
            className="text-violet-600 hover:bg-violet-50 border-none flex-shrink-0" 
            icon={<Plus size={16} />}
          >
            Log Hour
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-5 flex items-center justify-between gap-4 flex-wrap">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
          <PartyPopper size={18} className="text-emerald-600" />
        </div>
        <div>
          <p className="font-bold text-emerald-800">8-hour daily target completed! 🎉</p>
          <p className="text-sm text-emerald-600">Great job! You have logged a total of {totalHours.toFixed(1)}h of work today.</p>
        </div>
      </div>
      {isClockedIn && (
        <Button onClick={onAdd} className="bg-emerald-600 hover:bg-emerald-700 text-white flex-shrink-0" icon={<Plus size={16} />}>
          Log Extra Hour
        </Button>
      )}
    </div>
  );
};

// ---------- main page ----------
const WorkPage = () => {
  const { user } = useAuthStore();
  const { tasks, addTask, updateTask, deleteTask, getEmployeeTasks } = useWorkStore();
  const { todayRecord, initToday } = useAttendanceStore();
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [activeTag, setActiveTag] = useState(null);
  const [search, setSearch] = useState('');
  const [selectedDate, setSelectedDate] = useState(todayStr());

  useEffect(() => {
    initToday();
  }, [initToday]);

  const today = todayStr();
  const isToday = selectedDate === today;
  const isClockedIn = todayRecord?.status === 'working' || todayRecord?.status === 'on_break';

  const allTasks = getEmployeeTasks(user?.id, selectedDate);

  // week strip (Sun -> Sat) containing the selected date
  const weekDates = useMemo(() => {
    const sel = parseDateStr(selectedDate);
    const sunday = new Date(sel);
    sunday.setDate(sel.getDate() - sel.getDay());
    const start = formatDateStr(sunday);
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }, [selectedDate]);

  const weekSummaries = useMemo(
    () => weekDates.map(d => {
      const dayTasks = getEmployeeTasks(user?.id, d);
      const dayMins = dayTasks.reduce((sum, t) => sum + durationMinutes(t), 0);
      return {
        date: d,
        total: dayTasks.length,
        hours: dayMins / 60,
      };
    }),
    [weekDates, tasks, user?.id]
  );

  const availableTags = useMemo(() => {
    const set = new Set();
    allTasks.forEach(t => t.tags?.forEach(tag => set.add(tag)));
    return Array.from(set);
  }, [allTasks]);

  const filtered = allTasks
    .filter(t => {
      if (activeTag && !t.tags?.includes(activeTag)) return false;
      if (search && !t.title.toLowerCase().includes(search.toLowerCase()) && !t.description?.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    })
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const totalScheduledMins = allTasks.reduce((sum, t) => sum + durationMinutes(t), 0);
  const remainingMins = Math.max(0, 8 * 60 - totalScheduledMins);
  const remainingHoursText = remainingMins > 0 ? formatHours(remainingMins) : 'Goal Met 🎉';
  const progressPct = Math.min(100, Math.round((totalScheduledMins / (8 * 60)) * 100));

  const nowStr = nowTimeStr();
  const activeTaskId = isToday ? allTasks.find(t => t.startTime <= nowStr && t.endTime > nowStr)?.id : null;

  const greeting = (() => {
    const hour = new Date().getHours();
    if (hour < 12) return { text: 'Good morning', Icon: SunMedium };
    if (hour < 17) return { text: 'Good afternoon', Icon: SunMedium };
    if (hour < 21) return { text: 'Good evening', Icon: Sunset };
    return { text: 'Working late', Icon: Moon };
  })();
  const firstName = user?.fullName?.split(' ')[0];

  const handleAdd = (form) => {
    addTask({ ...form, status: 'completed', priority: 'medium', employeeId: user.id, employeeName: user.fullName });
    setShowModal(false);
    toast.success('Worklog added');
  };

  const handleEdit = (form) => {
    updateTask(editTask.id, { ...form, status: 'completed', priority: 'medium' });
    setEditTask(null);
    toast.success('Worklog updated');
  };

  const handleDelete = (taskId) => {
    if (confirm('Delete this worklog?')) {
      deleteTask(taskId);
      toast.success('Worklog deleted');
    }
  };

  const clearFilters = () => {
    setActiveTag(null);
    setSearch('');
  };
  const hasActiveFilters = !!activeTag || !!search;

  return (
    <div className="space-y-6">
      {/* Greeting + date navigator */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-violet-50 flex items-center justify-center flex-shrink-0">
            <greeting.Icon size={20} className="text-violet-500" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-gray-900 tracking-tight">
              {greeting.text}{firstName ? `, ${firstName}` : ''}
            </h2>
            <p className="text-sm text-gray-400">{friendlyDate(selectedDate, today)}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start lg:self-auto">
          <button
            onClick={() => setSelectedDate(addDays(selectedDate, -1))}
            className="p-2 rounded-xl border border-gray-200 text-gray-500 hover:text-violet-600 hover:border-violet-300 transition-colors"
            title="Previous day"
          >
            <ChevronLeft size={16} />
          </button>
          <div className="relative">
            <Calendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            <input
              type="date"
              value={selectedDate}
              onChange={e => setSelectedDate(e.target.value)}
              className="pl-9 pr-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100 transition-all duration-200"
            />
          </div>
          <button
            onClick={() => setSelectedDate(addDays(selectedDate, 1))}
            className="p-2 rounded-xl border border-gray-200 text-gray-500 hover:text-violet-600 hover:border-violet-300 transition-colors"
            title="Next day"
          >
            <ChevronRight size={16} />
          </button>
          {!isToday && (
            <button
              onClick={() => setSelectedDate(today)}
              className="px-3 py-2 rounded-xl text-sm font-semibold text-violet-600 bg-violet-50 hover:bg-violet-100 transition-colors"
            >
              Today
            </button>
          )}
        </div>
      </div>

      {/* Week strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1">
        {weekSummaries.map(({ date, total, hours }) => {
          const isSelected = date === selectedDate;
          const isThisToday = date === today;
          return (
            <button
              key={date}
              onClick={() => setSelectedDate(date)}
              className={`flex flex-col items-center gap-1 px-3.5 py-2.5 rounded-xl border min-w-[58px] transition-all duration-200 flex-shrink-0 ${
                isSelected
                  ? 'bg-violet-600 border-violet-600 text-white shadow-sm shadow-violet-100'
                  : isThisToday
                    ? 'bg-violet-50 border-violet-200 text-violet-700'
                    : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              <span className="text-[10px] font-bold uppercase tracking-wider opacity-70">
                {parseDateStr(date).toLocaleDateString(undefined, { weekday: 'short' })}
              </span>
              <span className="text-base font-extrabold">{parseDateStr(date).getDate()}</span>
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  hours === 0
                    ? 'bg-transparent'
                    : hours >= 8
                      ? 'bg-emerald-400'
                      : isSelected ? 'bg-white/70' : 'bg-violet-400'
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Focus banner: what needs attention right now */}
      <FocusBanner
        isToday={isToday}
        totalHours={totalScheduledMins / 60}
        onAdd={() => setShowModal(true)}
        isClockedIn={isClockedIn}
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Worklogs', value: allTasks.length, color: 'text-gray-900', icon: <Briefcase size={20} className="text-gray-500" />, iconBg: 'bg-gray-50' },
          { label: 'Hours Logged', value: formatHours(totalScheduledMins), color: 'text-violet-600', icon: <Clock size={20} className="text-violet-500" />, iconBg: 'bg-violet-50/50' },
          { label: 'Daily Target', value: '8h 0m', color: 'text-emerald-600', icon: <CheckCircle size={20} className="text-emerald-500" />, iconBg: 'bg-emerald-50/50' },
          { label: 'Remaining Hours', value: remainingHoursText, color: totalScheduledMins >= 8 * 60 ? 'text-emerald-600' : 'text-amber-600', icon: <Hourglass size={20} className="text-amber-500" />, iconBg: 'bg-amber-50/50' },
        ].map(s => (
          <div key={s.label} className="bg-white border border-gray-200 rounded-2xl p-5 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-between shadow-xs">
            <div>
              <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">{s.label}</p>
              <p className={`text-2xl font-extrabold ${s.color} mt-1.5`}>{s.value}</p>
            </div>
            <div className={`w-10 h-10 ${s.iconBg} rounded-xl flex items-center justify-center flex-shrink-0`}>
              {s.icon}
            </div>
          </div>
        ))}
      </div>

      {/* Progress: Daily hours goal */}
      {allTasks.length > 0 && (
        <Card className="bg-white border border-gray-200 shadow-sm overflow-hidden">
          <CardBody className="py-5 px-6">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="text-sm font-bold text-gray-900">Daily logged hours goal</h3>
                <p className="text-xs text-gray-400 mt-0.5">{formatHours(totalScheduledMins)} of 8 hours logged</p>
              </div>
              <span className="text-2xl font-extrabold text-violet-600">{progressPct}%</span>
            </div>
            <div className="h-4 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-violet-500 to-emerald-500 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-gray-400 mt-1 font-medium uppercase tracking-wider">
              <span>0 hours</span>
              <span>4 hours (Halfway)</span>
              <span>8 hours (Goal)</span>
            </div>
          </CardBody>
        </Card>
      )}

      {/* Controls */}
      <Card className="bg-white border border-gray-200 shadow-sm">
        <CardHeader className="border-b border-gray-100 bg-white">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex flex-wrap gap-2.5 items-center w-full sm:w-auto">
              <div className="relative flex-1 min-w-[200px] sm:flex-initial">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search tasks..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100 transition-all duration-200"
                />
              </div>
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="text-xs font-semibold text-gray-400 hover:text-red-500 px-2 py-2 transition-colors cursor-pointer"
                >
                  Clear filters
                </button>
              )}
            </div>
            <div className="flex flex-col items-end gap-1 w-full sm:w-auto">
              <Button
                onClick={() => setShowModal(true)}
                disabled={!isClockedIn || selectedDate !== todayStr()}
                icon={<Plus size={16} />}
                className="w-full sm:w-auto justify-center shadow-sm hover:shadow shadow-violet-100 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
              >
                Add Task
              </Button>
              {!isClockedIn && selectedDate === todayStr() && (
                <span className="text-[11px] text-red-500 font-medium">Clock in to add tasks</span>
              )}
              {selectedDate < todayStr() && (
                <span className="text-[11px] text-amber-500 font-medium">Cannot add tasks for past dates</span>
              )}
              {selectedDate > todayStr() && (
                <span className="text-[11px] text-amber-500 font-medium">Cannot add tasks for future dates</span>
              )}
            </div>
          </div>

          {availableTags.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap mt-3">
              <ListFilter size={12} className="text-gray-300 mr-0.5" />
              {availableTags.map(tag => (
                <button
                  key={tag}
                  onClick={() => setActiveTag(activeTag === tag ? null : tag)}
                  className={`text-xs font-medium px-2.5 py-1 rounded-full border transition-colors ${
                    activeTag === tag
                      ? 'bg-violet-600 border-violet-600 text-white'
                      : 'bg-gray-50 border-gray-100 text-gray-500 hover:bg-gray-100'
                  }`}
                >
                  #{tag}
                </button>
              ))}
            </div>
          )}
        </CardHeader>

        <CardBody>
          {filtered.length > 0 ? (
            <div className="space-y-3">
              {filtered.map(task => (
                <TaskCard
                  key={task.id}
                  task={task}
                  isActive={isToday && activeTaskId === task.id}
                  isClockedIn={isClockedIn}
                  onEdit={t => setEditTask(t)}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Briefcase size={28} className="text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {allTasks.length === 0 ? 'No tasks logged for this day' : 'No tasks match your filters'}
              </h3>
              <p className="text-gray-500 text-sm mb-6">
                {hasActiveFilters ? 'Try adjusting your search or filters' : 'Start tracking your work by adding a task'}
              </p>
              {!hasActiveFilters && (
                <Button 
                  onClick={() => setShowModal(true)} 
                  disabled={!isClockedIn || selectedDate !== todayStr()}
                  icon={<Plus size={16} />}
                >
                  Add Your First Task
                </Button>
              )}
              {hasActiveFilters && allTasks.length > 0 && (
                <Button variant="secondary" onClick={clearFilters}>Clear filters</Button>
              )}
            </div>
          )}
        </CardBody>
      </Card>

      {/* Add Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add Hourly Worklog">
        <TaskForm
          initial={{
            title: '', description: '', date: selectedDate, startTime: '09:00', endTime: '10:00',
            tags: ''
          }}
          onSubmit={handleAdd}
          onClose={() => setShowModal(false)}
        />
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={!!editTask} onClose={() => setEditTask(null)} title="Edit Hourly Worklog">
        {editTask && (
          <TaskForm
            initial={{ ...editTask, tags: editTask.tags?.join(', ') || '' }}
            onSubmit={handleEdit}
            onClose={() => setEditTask(null)}
          />
        )}
      </Modal>
    </div>
  );
};

export default WorkPage;