import React, { useEffect, useState } from 'react';
import {
  Clock, Play, Pause, Square, Coffee, CheckCircle, AlertCircle,
  Timer, Calendar, TrendingUp, Sun
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useAttendanceStore, getISTDate, getISTDateString, formatTime, formatDuration } from '../../store/attendanceStore';
import Card, { CardBody, CardHeader } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import { formatSecondsToHMS, formatSecondsToHM, formatTimeIST, getStatusColor } from '../../utils/helpers';
import toast from 'react-hot-toast';

const AttendancePage = () => {
  const { user } = useAuthStore();
  const { todayRecord, initToday, clockIn, startBreak, resumeWork, clockOut, getEmployeeRecords } = useAttendanceStore();
  const [currentTime, setCurrentTime] = useState(getISTDate());
  const [liveWorkSecs, setLiveWorkSecs] = useState(0);
  const [confirmModal, setConfirmModal] = useState(null);

  useEffect(() => {
    if (user) initToday(user.id);
  }, [user]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(getISTDate());
      if (todayRecord?.status === 'working' && todayRecord?.loginTime) {
        const now = Date.now();
        const loginMs = new Date(todayRecord.loginTime).getTime();
        const breakMs = (todayRecord.totalBreakSeconds || 0) * 1000;

        // Find open break
        const openBreak = todayRecord.breaks?.find(b => !b.end);
        const currentBreakMs = openBreak ? (now - new Date(openBreak.start).getTime()) : 0;

        const elapsed = Math.floor((now - loginMs - breakMs - currentBreakMs) / 1000);
        setLiveWorkSecs(Math.max(0, elapsed));
      } else if (todayRecord?.status === 'on_break') {
        // Keep showing current effective work
        const elapsed = todayRecord.effectiveWorkSeconds || 0;
        setLiveWorkSecs(elapsed);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [todayRecord]);

  const history = getEmployeeRecords(user?.id);

  const handleClockIn = () => {
    const today = getISTDateString();
    const existing = history.find(r => r.date === today);
    if (existing) {
      toast.error('You have already clocked in today!');
      return;
    }
    clockIn(user.id, user.fullName);
    toast.success('✅ Clock-in successful! Have a productive day!');
  };

  const handleBreak = () => {
    startBreak(user.id);
    toast('☕ Break started. Rest well!', { icon: '🛑' });
  };

  const handleResume = () => {
    resumeWork(user.id);
    toast.success('▶️ Welcome back! Resume clocked.');
  };

  const handleClockOut = () => setConfirmModal('logout');

  const confirmClockOut = () => {
    clockOut(user.id);
    setConfirmModal(null);
    const effective = todayRecord?.effectiveWorkSeconds || 0;
    if (effective < 8 * 3600) {
      toast('⚠️ Clocked out with less than 8 hours. Marked as Early Logout.', { icon: '⚠️', duration: 4000 });
    } else {
      toast.success('🎉 Clocked out successfully! Great work today!');
    }
  };

  const istHour = currentTime.getHours();
  const istMin = currentTime.getMinutes();
  const timeStr = currentTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
  const dateStr = currentTime.toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });

  const status = todayRecord?.status;
  const isLate = status === 'working' || status === 'on_break' || status === 'logged_out'
    ? todayRecord?.isLate
    : istHour > 9 || (istHour === 9 && istMin > 15);

  // Work progress
  const effectiveSecs = status === 'working' ? liveWorkSecs : (todayRecord?.effectiveWorkSeconds || 0);
  const progressPct = Math.min(Math.round((effectiveSecs / (8 * 3600)) * 100), 100);

  const getBreakDuration = () => {
    if (!todayRecord?.status === 'on_break') return todayRecord?.totalBreakSeconds || 0;
    const openBreak = todayRecord?.breaks?.find(b => !b.end);
    const currentBreakSec = openBreak ? Math.floor((Date.now() - new Date(openBreak.start).getTime()) / 1000) : 0;
    return (todayRecord?.totalBreakSeconds || 0) + currentBreakSec;
  };

  return (
    <div className="space-y-6">
      {/* Live Clock Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl p-6 text-white">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-slate-400 text-sm mb-1">
              <Sun size={14} />
              <span>Indian Standard Time (IST)</span>
            </div>
            <p className="text-5xl font-bold timer-display text-white">{timeStr}</p>
            <p className="text-slate-400 mt-1">{dateStr}</p>
          </div>
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 min-w-[200px]">
            <p className="text-xs text-slate-400 mb-1">Office Hours</p>
            <p className="text-white font-semibold">9:00 AM – 6:00 PM</p>
            <div className="mt-2 flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${istHour >= 9 && istHour < 18 ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'}`} />
              <span className="text-xs text-slate-400">
                {istHour >= 9 && istHour < 18 ? 'Office Open' : 'Office Closed'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">Late after 9:15 AM</p>
          </div>
        </div>
      </div>

      {/* Attendance Action Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Clock size={18} className="text-violet-600" />
              Today's Attendance
            </h3>
            {todayRecord && (
              <div className="flex items-center gap-2">
                {todayRecord.isLate && (
                  <Badge className="bg-orange-100 text-orange-700 border-orange-200">⚠ Late Arrival</Badge>
                )}
                {todayRecord.isEarlyLogout && (
                  <Badge className="bg-red-100 text-red-700 border-red-200">⚡ Early Logout</Badge>
                )}
                <Badge className={getStatusColor(status)}>
                  <span className={`w-1.5 h-1.5 rounded-full mr-1 ${
                    status === 'working' ? 'bg-emerald-500 animate-pulse' :
                    status === 'on_break' ? 'bg-amber-500' : 'bg-gray-500'
                  }`} />
                  {status === 'working' ? 'Working' : status === 'on_break' ? 'On Break' : 'Logged Out'}
                </Badge>
              </div>
            )}
          </div>
        </CardHeader>
        <CardBody>
          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3 mb-6">
            {!status && (
              <Button
                onClick={handleClockIn}
                size="lg"
                className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-200 px-8"
                icon={<Play size={18} />}
              >
                Clock In
              </Button>
            )}
            {status === 'working' && (
              <>
                <Button
                  onClick={handleBreak}
                  variant="warning"
                  size="lg"
                  icon={<Coffee size={18} />}
                >
                  Start Break
                </Button>
                <Button
                  onClick={handleClockOut}
                  variant="danger"
                  size="lg"
                  icon={<Square size={18} />}
                >
                  Clock Out
                </Button>
              </>
            )}
            {status === 'on_break' && (
              <>
                <Button
                  onClick={handleResume}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-200"
                  size="lg"
                  icon={<Play size={18} />}
                >
                  Resume Work
                </Button>
                <Button
                  onClick={handleClockOut}
                  variant="danger"
                  size="lg"
                  icon={<Square size={18} />}
                >
                  Clock Out
                </Button>
              </>
            )}
            {status === 'logged_out' && (
              <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
                <CheckCircle size={20} className="text-emerald-600" />
                <div>
                  <p className="font-semibold text-emerald-800">Work day completed!</p>
                  <p className="text-sm text-emerald-600">You have clocked out for today. See you tomorrow!</p>
                </div>
              </div>
            )}
          </div>

          {/* Stats Grid */}
          {todayRecord && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-violet-50 border border-violet-100 rounded-xl p-4">
                <p className="text-xs text-violet-600 font-medium mb-2 flex items-center gap-1">
                  <Play size={12} /> Login Time
                </p>
                <p className="text-xl font-bold text-gray-900">{formatTimeIST(todayRecord.loginTime)}</p>
                {todayRecord.isLate && <p className="text-xs text-orange-600 mt-1">Late arrival ⚠️</p>}
              </div>
              <div className="bg-gray-50 border border-gray-100 rounded-xl p-4">
                <p className="text-xs text-gray-600 font-medium mb-2 flex items-center gap-1">
                  <Square size={12} /> Logout Time
                </p>
                <p className="text-xl font-bold text-gray-900">
                  {todayRecord.logoutTime ? formatTimeIST(todayRecord.logoutTime) : '--:--'}
                </p>
                {todayRecord.isEarlyLogout && <p className="text-xs text-red-600 mt-1">Early exit ⚡</p>}
              </div>
              <div className="bg-amber-50 border border-amber-100 rounded-xl p-4">
                <p className="text-xs text-amber-600 font-medium mb-2 flex items-center gap-1">
                  <Coffee size={12} /> Break Duration
                </p>
                <p className="text-xl font-bold text-gray-900">{formatSecondsToHM(getBreakDuration())}</p>
                <p className="text-xs text-gray-500 mt-1">{(todayRecord?.breaks || []).length} break{(todayRecord?.breaks || []).length !== 1 ? 's' : ''}</p>
              </div>
              <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4">
                <p className="text-xs text-emerald-600 font-medium mb-2 flex items-center gap-1">
                  <Timer size={12} /> Active Work
                </p>
                <p className="text-xl font-bold text-gray-900 timer-display">
                  {status === 'working' ? formatSecondsToHMS(liveWorkSecs) : formatSecondsToHM(effectiveSecs)}
                </p>
                <p className="text-xs text-gray-500 mt-1">of 8h required</p>
              </div>
            </div>
          )}

          {/* Work Progress */}
          {todayRecord && (
            <div className="mt-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700">Work Progress</span>
                <span className="text-sm font-bold text-violet-600">{progressPct}%</span>
              </div>
              <div className="h-4 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-1000 ${
                    progressPct >= 100 ? 'bg-gradient-to-r from-emerald-500 to-emerald-600' :
                    progressPct >= 60 ? 'bg-gradient-to-r from-violet-500 to-indigo-500' :
                    'bg-gradient-to-r from-amber-400 to-orange-400'
                  }`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-gray-400 mt-1">
                <span>0h</span>
                <span>4h (halfway)</span>
                <span>8h (goal)</span>
              </div>
            </div>
          )}

          {!todayRecord && (
            <div className="text-center py-8">
              <div className="relative w-20 h-20 mx-auto mb-4">
                <div className="w-20 h-20 bg-violet-100 rounded-full flex items-center justify-center">
                  <Clock size={32} className="text-violet-600" />
                </div>
                {isLate && (
                  <div className="absolute -top-1 -right-1 w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center">
                    <AlertCircle size={14} className="text-white" />
                  </div>
                )}
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Ready to start your day?</h3>
              {isLate && (
                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-orange-50 border border-orange-200 rounded-lg mb-3">
                  <AlertCircle size={14} className="text-orange-600" />
                  <p className="text-sm text-orange-700 font-medium">Note: Logging in after 9:15 AM will be marked as Late</p>
                </div>
              )}
              <p className="text-gray-500 text-sm">Click "Clock In" to start tracking your work hours.</p>
            </div>
          )}
        </CardBody>
      </Card>

      {/* Break Timeline */}
      {todayRecord?.breaks?.length > 0 && (
        <Card>
          <CardHeader>
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <Coffee size={16} className="text-amber-500" />
              Break Timeline
            </h3>
          </CardHeader>
          <CardBody>
            <div className="space-y-3">
              {todayRecord.breaks.map((b, i) => {
                const dur = b.end ? Math.floor((new Date(b.end) - new Date(b.start)) / 1000) : 0;
                return (
                  <div key={i} className="flex items-center gap-4 p-3 bg-amber-50 border border-amber-100 rounded-xl">
                    <div className="w-8 h-8 bg-amber-200 rounded-lg flex items-center justify-center text-amber-700 font-bold text-sm">
                      {i + 1}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-4 text-sm">
                        <span className="text-gray-700">
                          <span className="font-medium">Start:</span> {formatTimeIST(b.start)}
                        </span>
                        <span className="text-gray-700">
                          <span className="font-medium">End:</span> {b.end ? formatTimeIST(b.end) : <span className="text-amber-600">Ongoing</span>}
                        </span>
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-amber-700">
                      {b.end ? formatSecondsToHM(dur) : 'Ongoing'}
                    </span>
                  </div>
                );
              })}
            </div>
          </CardBody>
        </Card>
      )}

      {/* Attendance History */}
      <Card>
        <CardHeader>
          <h3 className="font-semibold text-gray-900 flex items-center gap-2">
            <Calendar size={16} className="text-violet-600" />
            Recent Attendance History
          </h3>
        </CardHeader>
        <CardBody className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-3">Date</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-3">Login</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-3">Logout</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-3">Break</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-3">Work Hours</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {history.slice(0, 10).map(record => (
                  <tr key={record.id} className="table-row-hover">
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-gray-900">
                        {new Date(record.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </p>
                      <p className="text-xs text-gray-400">{new Date(record.date).toLocaleDateString('en-IN', { weekday: 'short' })}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-900">{formatTimeIST(record.loginTime)}</p>
                      {record.isLate && <span className="text-xs text-orange-600 font-medium">Late</span>}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">{record.logoutTime ? formatTimeIST(record.logoutTime) : '--'}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{formatSecondsToHM(record.totalBreakSeconds)}</td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{formatSecondsToHM(record.effectiveWorkSeconds)}</td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                        <Badge className={getStatusColor(record.status)} size="sm">{record.status === 'logged_out' ? 'Present' : record.status}</Badge>
                        {record.isEarlyLogout && <span className="text-xs text-red-600">Early Exit</span>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {history.length === 0 && (
              <div className="text-center py-12 text-gray-400">No attendance records yet</div>
            )}
          </div>
        </CardBody>
      </Card>

      {/* Confirm Logout Modal */}
      {confirmModal === 'logout' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={() => setConfirmModal(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full">
            <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Square size={24} className="text-red-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 text-center mb-2">Confirm Clock Out</h3>
            <p className="text-gray-500 text-sm text-center mb-2">
              You have worked <strong>{formatSecondsToHM(liveWorkSecs)}</strong> today.
            </p>
            {liveWorkSecs < 8 * 3600 && (
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 mb-4">
                <p className="text-xs text-orange-700 text-center">
                  ⚠️ You haven't completed 8 hours. This will be marked as <strong>Early Logout</strong>.
                </p>
              </div>
            )}
            <div className="flex gap-3">
              <button onClick={() => setConfirmModal(null)} className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-gray-700 font-medium hover:bg-gray-50 transition-colors text-sm">
                Cancel
              </button>
              <button onClick={confirmClockOut} className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition-colors text-sm">
                Clock Out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendancePage;
