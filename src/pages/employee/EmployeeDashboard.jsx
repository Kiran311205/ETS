import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock, Briefcase, Calendar, Bell, CheckCircle,
  AlertCircle, Zap, ArrowUpRight, TrendingUp, Coffee,
  Sun, Sunset, Moon, ChevronRight, BarChart2, Shield
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useAttendanceStore, getISTDate, getISTDateString, formatDuration } from '../../store/attendanceStore';
import { useWorkStore } from '../../store/workStore';
import { useLeaveStore } from '../../store/leaveStore';
import { useNotificationStore } from '../../store/notificationStore';
import { getStatusColor, getStatusLabel, formatSecondsToHMS, formatTimeIST, getRelativeTime, getLeaveTypeLabel, getLeaveTypeColor } from '../../utils/helpers';

/* ─── Design tokens ─────────────────────────────────────────────────── */
const tokens = {
  accent: '#6C47FF',
  accentLight: '#EEE9FF',
  accentMid: '#9B7FFF',
  success: '#12B76A',
  successLight: '#ECFDF3',
  warning: '#F79009',
  warningLight: '#FFFAEB',
  danger: '#F04438',
  dangerLight: '#FEF3F2',
  info: '#0EA5E9',
  infoLight: '#F0F9FF',
  surface: '#FFFFFF',
  bg: '#F7F6FF',
  border: '#E9E4FF',
  textPrimary: '#16052E',
  textSecondary: '#6E6B7B',
  textMuted: '#A89EC0',
};

const DEFAULT_LEAVE_BALANCE = {
  casual: { remaining: 0, total: 0 },
  sick: { remaining: 0, total: 0 },
  earned: { remaining: 0, total: 0 },
};

/* ─── Greeting helper ───────────────────────────────────────────────── */
const getGreeting = () => {
  const h = getISTDate().getHours();
  if (h < 12) return { text: 'Good Morning', Icon: Sun };
  if (h < 17) return { text: 'Good Afternoon', Icon: Sunset };
  return { text: 'Good Evening', Icon: Moon };
};

/* ─── Shared primitives ─────────────────────────────────────────────── */
const Card = ({ children, style = {}, className = '' }) => (
  <div
    className={className}
    style={{
      background: tokens.surface,
      borderRadius: 20,
      border: `1px solid ${tokens.border}`,
      boxShadow: '0 2px 12px rgba(108,71,255,0.06)',
      overflow: 'hidden',
      ...style,
    }}
  >
    {children}
  </div>
);

const SectionLabel = ({ children }) => (
  <p style={{
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    color: tokens.textMuted,
    marginBottom: 12,
  }}>
    {children}
  </p>
);

/* ─── Pill badge ────────────────────────────────────────────────────── */
const Pill = ({ children, color = tokens.accent, bg = tokens.accentLight }) => (
  <span style={{
    display: 'inline-flex',
    alignItems: 'center',
    gap: 4,
    padding: '3px 10px',
    borderRadius: 999,
    fontSize: 11,
    fontWeight: 600,
    color,
    background: bg,
    letterSpacing: '0.02em',
  }}>
    {children}
  </span>
);

/* ─── Hero stat ─────────────────────────────────────────────────────── */
const HeroStat = ({ label, value, icon: Icon, color, bg, to }) => {
  const content = (
    <>
      <div style={{
        width: 32, height: 32, borderRadius: 10,
        background: color + '22',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Icon size={16} color={color} />
      </div>
      <p style={{ fontSize: 22, fontWeight: 800, color: tokens.textPrimary, margin: 0, lineHeight: 1.1 }}>{value}</p>
      <p style={{ fontSize: 12, color: tokens.textSecondary, margin: 0 }}>{label}</p>
    </>
  );

  if (to) {
    return (
      <Link to={to} style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        padding: '16px 20px',
        borderRadius: 16,
        background: bg,
        flex: '1 1 0',
        minWidth: 110,
        textDecoration: 'none',
        cursor: 'pointer',
        transition: 'transform 0.18s, box-shadow 0.18s',
      }}
        onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(108,71,255,0.1)'; }}
        onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}
      >
        {content}
      </Link>
    );
  }

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: 6,
      padding: '16px 20px',
      borderRadius: 16,
      background: bg,
      flex: '1 1 0',
      minWidth: 110,
    }}>
      {content}
    </div>
  );
};

/* ─── Progress ring ─────────────────────────────────────────────────── */
const Ring = ({ pct, size = 80, stroke = 7, color = tokens.accent, children }) => {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={tokens.border} strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={color} strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circ}`}
          style={{ transition: 'stroke-dasharray 0.6s ease' }}
        />
      </svg>
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexDirection: 'column',
      }}>
        {children}
      </div>
    </div>
  );
};

/* ─── Task pill ─────────────────────────────────────────────────────── */
const TaskRow = ({ task }) => {
  const mins = (() => {
    const hhmmStart = task.startTime;
    const hhmmEnd = task.endTime;
    if (!hhmmStart || !hhmmEnd) return 0;
    const [sh, sm] = hhmmStart.split(':').map(Number);
    const [eh, em] = hhmmEnd.split(':').map(Number);
    const m = (eh * 60 + em) - (sh * 60 + sm);
    return m > 0 ? m : 0;
  })();
  
  const formatMins = (mins) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h === 0) return `${m}m`;
    if (m === 0) return `${h}h`;
    return `${h}h ${m}m`;
  };
  
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 12,
      padding: '10px 16px',
      borderRadius: 12,
      background: '#FAFAFA',
      marginBottom: 6,
    }}>
      <div style={{
        width: 8, height: 8, borderRadius: '50%',
        background: tokens.accent, flexShrink: 0,
      }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{
          fontSize: 13, fontWeight: 500,
          color: tokens.textPrimary,
          margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>
          {task.title}
        </p>
        <p style={{ fontSize: 11, color: tokens.textMuted, margin: 0 }}>{task.startTime} – {task.endTime}</p>
      </div>
      {mins > 0 && <Pill color={tokens.accent} bg={tokens.accentLight}>{formatMins(mins)}</Pill>}
    </div>
  );
};

/* ─── Leave bar ─────────────────────────────────────────────────────── */
const LeaveBar = ({ label, remaining, total, color }) => {
  const pct = total > 0 ? (remaining / total) * 100 : 0;
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
        <span style={{ fontSize: 13, fontWeight: 500, color: tokens.textPrimary, textTransform: 'capitalize' }}>{label} Leave</span>
        <span style={{ fontSize: 12, color: tokens.textSecondary }}>{remaining} / {total} days</span>
      </div>
      <div style={{ height: 6, background: tokens.border, borderRadius: 99, overflow: 'hidden' }}>
        <div style={{
          height: '100%', width: `${pct}%`, borderRadius: 99,
          background: color, transition: 'width 0.5s ease',
        }} />
      </div>
    </div>
  );
};

/* ─── Notification row ──────────────────────────────────────────────── */
const NotifRow = ({ notif }) => {
  const emojiMap = {
    leave_approved: { icon: CheckCircle, color: tokens.success, bg: tokens.successLight },
    leave_rejected: { icon: AlertCircle, color: tokens.danger, bg: tokens.dangerLight },
    announcement: { icon: Bell, color: tokens.warning, bg: tokens.warningLight },
  };
  const m = emojiMap[notif.type] || { icon: Bell, color: tokens.accent, bg: tokens.accentLight };
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 12,
      padding: '12px 20px',
      background: !notif.isRead ? '#F9F7FF' : 'transparent',
      borderBottom: `1px solid ${tokens.border}`,
    }}>
      <div style={{
        width: 36, height: 36, borderRadius: 10,
        background: m.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      }}>
        <m.icon size={16} color={m.color} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: 13, fontWeight: 500, color: tokens.textPrimary, margin: 0 }}>{notif.title}</p>
        <p style={{ fontSize: 12, color: tokens.textSecondary, margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{notif.message}</p>
      </div>
      <div style={{ textAlign: 'right', flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
        <span style={{ fontSize: 11, color: tokens.textMuted }}>{getRelativeTime(notif.createdAt)}</span>
        {!notif.isRead && <span style={{ width: 7, height: 7, borderRadius: '50%', background: tokens.accent, display: 'inline-block' }} />}
      </div>
    </div>
  );
};

/* ─── Quick action card ─────────────────────────────────────────────── */
const QuickCard = ({ label, desc, path, Icon, color, bg }) => (
  <Link to={path} style={{ textDecoration: 'none' }}>
    <div style={{
      background: tokens.surface,
      border: `1px solid ${tokens.border}`,
      borderRadius: 18,
      padding: '18px 16px',
      display: 'flex',
      flexDirection: 'column',
      gap: 12,
      cursor: 'pointer',
      transition: 'box-shadow 0.18s, transform 0.18s',
      boxShadow: '0 1px 6px rgba(108,71,255,0.05)',
    }}
      onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 6px 24px rgba(108,71,255,0.14)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
      onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 1px 6px rgba(108,71,255,0.05)'; e.currentTarget.style.transform = 'none'; }}
    >
      <div style={{
        width: 40, height: 40, borderRadius: 12,
        background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Icon size={18} color={color} />
      </div>
      <div>
        <p style={{ fontSize: 13, fontWeight: 700, color: tokens.textPrimary, margin: 0 }}>{label}</p>
        <p style={{ fontSize: 11, color: tokens.textSecondary, margin: '2px 0 0' }}>{desc}</p>
      </div>
      <ArrowUpRight size={14} color={tokens.textMuted} style={{ marginLeft: 'auto' }} />
    </div>
  </Link>
);

/* ═══════════════════════════════════════════════════════════════════════
   MAIN DASHBOARD
══════════════════════════════════════════════════════════════════════ */
const EmployeeDashboard = () => {
  const { user } = useAuthStore();
  const { todayRecord, initToday, records } = useAttendanceStore();
  const { getEmployeeTasks } = useWorkStore();
  const { getEmployeeLeaves, getLeaveBalance, fetchLeaveBalance } = useLeaveStore();
  const { getEmployeeNotifications, getUnreadCount } = useNotificationStore();
  const [liveSeconds, setLiveSeconds] = useState(0);
  const [currentTime, setCurrentTime] = useState(getISTDate());

  useEffect(() => { if (user) initToday(user.id); }, [user]);
  useEffect(() => { if (user) fetchLeaveBalance(); }, [user, fetchLeaveBalance]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(getISTDate());
      if (todayRecord?.status === 'working' && todayRecord?.loginTime) {
        const now = Date.now();
        const loginMs = new Date(todayRecord.loginTime).getTime();
        const breakMs = (todayRecord.totalBreakSeconds || 0) * 1000;
        setLiveSeconds(Math.max(0, Math.floor((now - loginMs - breakMs) / 1000)));
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [todayRecord]);

  const today = getISTDateString();
  const todayTasks = getEmployeeTasks(user?.id, today);
  const recentLeaves = getEmployeeLeaves(user?.id).slice(0, 3);
  const notifications = getEmployeeNotifications(user?.id).slice(0, 4);
  const leaveBalance = getLeaveBalance(user?.id) || DEFAULT_LEAVE_BALANCE;
  const unread = getUnreadCount(user?.id);

  const last30 = records.filter(r => r.employeeId === user?.id).slice(0, 30);
  const presentDays = last30.length;
  const lateDays = last30.filter(r => r.isLate).length;
  const todayMins = todayTasks.reduce((sum, t) => {
    const [sh, sm] = t.startTime.split(':').map(Number);
    const [eh, em] = t.endTime.split(':').map(Number);
    const diff = (eh * 60 + em) - (sh * 60 + sm);
    return sum + (diff > 0 ? diff : 0);
  }, 0);
  
  const todayHoursText = (() => {
    const h = Math.floor(todayMins / 60);
    const m = todayMins % 60;
    if (h === 0) return `${m}m`;
    if (m === 0) return `${h}h`;
    return `${h}h ${m}m`;
  })();
  
  const totalLeaveLeft = (leaveBalance.casual?.remaining || 0) + (leaveBalance.sick?.remaining || 0);

  const workSeconds = todayRecord?.status === 'working' ? liveSeconds : (todayRecord?.effectiveWorkSeconds || 0);
  const workPct = Math.min(Math.round((workSeconds / (8 * 3600)) * 100), 100);

  const { text: greetText, Icon: GreetIcon } = getGreeting();

  const quickLinks = [
    { label: 'Mark Attendance', path: '/employee/attendance', Icon: Clock, color: tokens.accent, bg: tokens.accentLight, desc: 'Log in / out' },
    { label: 'Work Log', path: '/employee/work', Icon: Briefcase, color: tokens.info, bg: tokens.infoLight, desc: 'Track tasks' },
    { label: 'Apply Leave', path: '/employee/leave', Icon: Calendar, color: tokens.success, bg: tokens.successLight, desc: 'Request time off' },
    { label: 'Notifications', path: '/employee/notifications', Icon: Bell, color: tokens.warning, bg: tokens.warningLight, desc: `${unread} unread` },
  ];

  const leaveColors = {
    casual: '#378ADD',
    sick: '#E24B4A',
    earned: '#12B76A',
  };

  return (
    <div style={{ fontFamily: 'Inter, -apple-system, sans-serif' }}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

        {/* ── HERO BANNER ────────────────────────────────────────────── */}
        <div style={{
          background: `linear-gradient(135deg, #2D0A8F 0%, #6C47FF 55%, #9B7FFF 100%)`,
          borderRadius: 24,
          padding: '32px 36px',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 8px 32px rgba(108,71,255,0.35)',
        }}>
          {/* decorative orbs */}
          {[
            { w: 220, h: 220, top: -60, right: 80, opacity: 0.08 },
            { w: 140, h: 140, top: 40, right: -20, opacity: 0.06 },
            { w: 80, h: 80, bottom: -20, right: 160, opacity: 0.1 },
            { w: 60, h: 60, bottom: 10, left: 300, opacity: 0.07 },
          ].map((o, i) => (
            <div key={i} style={{
              position: 'absolute',
              width: o.w, height: o.h,
              borderRadius: '50%',
              background: '#fff',
              opacity: o.opacity,
              top: o.top, bottom: o.bottom,
              left: o.left, right: o.right,
            }} />
          ))}

          <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 24 }}>
            {/* Left: greeting */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <GreetIcon size={16} color='rgba(255,255,255,0.7)' />
                <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.75)', margin: 0, fontWeight: 500 }}>{greetText}</p>
              </div>
              <h1 style={{ fontSize: 28, fontWeight: 800, color: '#fff', margin: 0, lineHeight: 1.2 }}>
                {user?.fullName} 👋
              </h1>
              <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.65)', margin: '6px 0 0' }}>
                {user?.position} · {user?.department}
              </p>

              {/* date/time pill */}
              <div style={{
                marginTop: 16,
                display: 'inline-flex', alignItems: 'center', gap: 8,
                background: 'rgba(255,255,255,0.12)',
                backdropFilter: 'blur(6px)',
                border: '1px solid rgba(255,255,255,0.18)',
                borderRadius: 999, padding: '5px 14px',
              }}>
                <Clock size={12} color='rgba(255,255,255,0.8)' />
                <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.85)', fontWeight: 500 }}>
                  {currentTime.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}
                  {' · '}
                  {currentTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>

            {/* Right: live status widget */}
            <div style={{
              background: 'rgba(255,255,255,0.1)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255,255,255,0.18)',
              borderRadius: 20,
              padding: '20px 28px',
              minWidth: 200,
              textAlign: 'center',
            }}>
              {todayRecord ? (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, marginBottom: 10 }}>
                    <span style={{
                      width: 8, height: 8, borderRadius: '50%',
                      background: todayRecord.status === 'working' ? '#4ADE80' : todayRecord.status === 'on_break' ? '#FBBF24' : '#94A3B8',
                      boxShadow: todayRecord.status === 'working' ? '0 0 0 3px rgba(74,222,128,0.3)' : 'none',
                      animation: todayRecord.status === 'working' ? 'pulse 2s infinite' : 'none',
                    }} />
                    <span style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.9)' }}>
                      {getStatusLabel(todayRecord.status)}
                    </span>
                  </div>

                  {todayRecord.status === 'working' && (
                    <p style={{ fontSize: 30, fontWeight: 800, color: '#fff', margin: '0 0 4px', fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.5px' }}>
                      {formatSecondsToHMS(liveSeconds)}
                    </p>
                  )}
                  {todayRecord.status === 'logged_out' && (
                    <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)', margin: 0 }}>Done for today ✓</p>
                  )}
                  {todayRecord.status === 'on_break' && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'center' }}>
                      <Coffee size={14} color='rgba(255,255,255,0.7)' />
                      <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)' }}>On break</span>
                    </div>
                  )}

                  <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', margin: '6px 0 0' }}>
                    IN: {formatTimeIST(todayRecord.loginTime)}
                  </p>
                </>
              ) : (
                <>
                  <Clock size={26} color='rgba(255,255,255,0.5)' style={{ display: 'block', margin: '0 auto 8px' }} />
                  <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.65)', margin: '0 0 12px' }}>Not clocked in yet</p>
                  <Link to="/employee/attendance" style={{
                    display: 'inline-flex', alignItems: 'center', gap: 6,
                    padding: '8px 18px', borderRadius: 999,
                    background: '#fff', color: tokens.accent,
                    fontSize: 13, fontWeight: 700, textDecoration: 'none',
                  }}>
                    <Zap size={13} /> Clock In
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>

        {/* ── STAT ROW ───────────────────────────────────────────────── */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
          <HeroStat label="Days Present (30d)" value={presentDays} icon={CheckCircle} color={tokens.success} bg={tokens.successLight} to="/employee/attendance" />
          <HeroStat label="Late Arrivals" value={lateDays} icon={AlertCircle} color={tokens.warning} bg={tokens.warningLight} to="/employee/attendance" />
          <HeroStat label="Hours Logged" value={todayHoursText} icon={BarChart2} color={tokens.accent} bg={tokens.accentLight} to="/employee/work" />
          <HeroStat label="Leave Balance" value={`${totalLeaveLeft}d`} icon={Shield} color={tokens.info} bg={tokens.infoLight} to="/employee/leave" />
        </div>

        {/* ── QUICK ACTIONS ──────────────────────────────────────────── */}
        <div>
          <SectionLabel>Quick Actions</SectionLabel>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 14 }}>
            {quickLinks.map(q => (
              <QuickCard key={q.path} label={q.label} desc={q.desc} path={q.path} Icon={q.Icon} color={q.color} bg={q.bg} />
            ))}
          </div>
        </div>

        {/* ── THREE COLUMN SECTION ───────────────────────────────────── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 18 }}>

          {/* Attendance card */}
          <Card>
            <div style={{ padding: '20px 20px 0' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 10, background: tokens.accentLight, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Clock size={15} color={tokens.accent} />
                  </div>
                  <span style={{ fontSize: 14, fontWeight: 700, color: tokens.textPrimary }}>Today's Attendance</span>
                </div>
                <Link to="/employee/attendance" style={{ fontSize: 12, color: tokens.accent, fontWeight: 600, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 3 }}>
                  Details <ChevronRight size={12} />
                </Link>
              </div>
            </div>

            {todayRecord ? (
              <div style={{ padding: '0 20px 20px' }}>
                {/* Ring + info */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 20 }}>
                  <Ring pct={workPct} color={tokens.accent}>
                    <span style={{ fontSize: 15, fontWeight: 800, color: tokens.textPrimary }}>{workPct}%</span>
                  </Ring>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: 11, color: tokens.textMuted, margin: '0 0 2px' }}>Work Hours</p>
                    <p style={{ fontSize: 20, fontWeight: 800, color: tokens.textPrimary, margin: '0 0 8px' }}>
                      {formatDuration(workSeconds)}
                    </p>
                    <p style={{ fontSize: 11, color: tokens.textSecondary, margin: 0 }}>of 8 hrs required</p>
                  </div>
                </div>

                {/* In/Break/Status pills */}
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, background: tokens.bg, borderRadius: 12, padding: '10px 14px' }}>
                    <p style={{ fontSize: 11, color: tokens.textMuted, margin: '0 0 2px' }}>Clock In</p>
                    <p style={{ fontSize: 13, fontWeight: 600, color: tokens.textPrimary, margin: 0 }}>{formatTimeIST(todayRecord.loginTime)}</p>
                  </div>
                  <div style={{ flex: 1, background: tokens.bg, borderRadius: 12, padding: '10px 14px' }}>
                    <p style={{ fontSize: 11, color: tokens.textMuted, margin: '0 0 2px' }}>Break Time</p>
                    <p style={{ fontSize: 13, fontWeight: 600, color: tokens.textPrimary, margin: 0 }}>{formatDuration(todayRecord.totalBreakSeconds || 0)}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ padding: '0 20px 28px', textAlign: 'center' }}>
                <div style={{
                  width: 64, height: 64, borderRadius: '50%',
                  background: tokens.accentLight,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 12px',
                }}>
                  <Clock size={26} color={tokens.accent} />
                </div>
                <p style={{ fontSize: 13, color: tokens.textSecondary, margin: '0 0 16px' }}>You haven't clocked in yet</p>
                <Link to="/employee/attendance" style={{
                  display: 'inline-flex', alignItems: 'center', gap: 7,
                  padding: '10px 22px', borderRadius: 999,
                  background: tokens.accent, color: '#fff',
                  fontSize: 13, fontWeight: 700, textDecoration: 'none',
                  boxShadow: '0 4px 14px rgba(108,71,255,0.35)',
                }}>
                  <Zap size={14} /> Clock In Now
                </Link>
              </div>
            )}
          </Card>

          {/* Tasks card */}
          <Card>
            <div style={{ padding: '20px 20px 12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 10, background: tokens.infoLight, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Briefcase size={15} color={tokens.info} />
                  </div>
                  <span style={{ fontSize: 14, fontWeight: 700, color: tokens.textPrimary }}>Today's Tasks</span>
                </div>
                <Link to="/employee/work" style={{ fontSize: 12, color: tokens.accent, fontWeight: 600, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 3 }}>
                  View All <ChevronRight size={12} />
                </Link>
              </div>

              {/* compact progress bar */}
              {todayTasks.length > 0 && (
                <div style={{ marginBottom: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                    <span style={{ fontSize: 12, color: tokens.textMuted }}>{todayHoursText} logged today</span>
                    <span style={{ fontSize: 12, fontWeight: 600, color: tokens.success }}>{Math.min(100, Math.round((todayMins / (8 * 60)) * 100))}%</span>
                  </div>
                  <div style={{ height: 5, background: tokens.border, borderRadius: 99, overflow: 'hidden' }}>
                    <div style={{
                      height: '100%',
                      width: `${Math.min(100, Math.round((todayMins / (8 * 60)) * 100))}%`,
                      background: `linear-gradient(90deg, ${tokens.accent}, ${tokens.success})`,
                      borderRadius: 99, transition: 'width 0.5s',
                    }} />
                  </div>
                </div>
              )}
            </div>

            <div style={{ padding: '0 12px 12px' }}>
              {todayTasks.length > 0 ? (
                todayTasks.slice(0, 4).map(t => <TaskRow key={t.id} task={t} />)
              ) : (
                <div style={{ textAlign: 'center', padding: '16px 0 24px' }}>
                  <Briefcase size={28} color={tokens.textMuted} style={{ display: 'block', margin: '0 auto 8px' }} />
                  <p style={{ fontSize: 13, color: tokens.textSecondary, margin: '0 0 8px' }}>No worklogs registered today</p>
                  <Link to="/employee/work" style={{ fontSize: 12, color: tokens.accent, fontWeight: 600, textDecoration: 'none' }}>+ Log Work</Link>
                </div>
              )}
            </div>
          </Card>

          {/* Leave card */}
          <Card>
            <div style={{ padding: '20px 20px 14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 10, background: tokens.successLight, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Calendar size={15} color={tokens.success} />
                  </div>
                  <span style={{ fontSize: 14, fontWeight: 700, color: tokens.textPrimary }}>Leave Overview</span>
                </div>
                <Link to="/employee/leave" style={{ fontSize: 12, color: tokens.accent, fontWeight: 600, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 3 }}>
                  Apply <ChevronRight size={12} />
                </Link>
              </div>

              {Object.entries(leaveBalance || DEFAULT_LEAVE_BALANCE).map(([type, bal]) => (
                <LeaveBar key={type} label={type} remaining={bal.remaining} total={bal.total} color={leaveColors[type] || tokens.accent} />
              ))}

              {recentLeaves.length > 0 && (
                <>
                  <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: tokens.textMuted, margin: '16px 0 10px' }}>Recent Requests</p>
                  {recentLeaves.slice(0, 2).map(lv => {
                    const isApproved = lv.status === 'approved';
                    const isPending = lv.status === 'pending';
                    const sc = isApproved ? { color: tokens.success, bg: tokens.successLight }
                      : isPending ? { color: tokens.warning, bg: tokens.warningLight }
                        : { color: tokens.danger, bg: tokens.dangerLight };
                    return (
                      <div key={lv.id} style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        padding: '9px 0', borderBottom: `1px solid ${tokens.border}`,
                      }}>
                        <div>
                          <p style={{ fontSize: 13, fontWeight: 500, color: tokens.textPrimary, margin: 0 }}>{getLeaveTypeLabel(lv.leaveType)}</p>
                          <p style={{ fontSize: 11, color: tokens.textMuted, margin: 0 }}>{lv.days} day{lv.days > 1 ? 's' : ''}</p>
                        </div>
                        <Pill color={sc.color} bg={sc.bg}>{lv.status}</Pill>
                      </div>
                    );
                  })}
                </>
              )}
            </div>
          </Card>
        </div>

        {/* ── NOTIFICATIONS ─────────────────────────────────────────── */}
        {notifications.length > 0 && (
          <Card>
            <div style={{ padding: '18px 20px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: `1px solid ${tokens.border}` }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 32, height: 32, borderRadius: 10, background: tokens.warningLight, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Bell size={15} color={tokens.warning} />
                </div>
                <span style={{ fontSize: 14, fontWeight: 700, color: tokens.textPrimary }}>Notifications</span>
                {unread > 0 && (
                  <Pill color={tokens.accent} bg={tokens.accentLight}>{unread} new</Pill>
                )}
              </div>
              <Link to="/employee/notifications" style={{ fontSize: 12, color: tokens.accent, fontWeight: 600, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 3 }}>
                View All <ChevronRight size={12} />
              </Link>
            </div>
            {notifications.map(n => <NotifRow key={n.id} notif={n} />)}
          </Card>
        )}

      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { box-shadow: 0 0 0 3px rgba(74,222,128,0.3); }
          50% { box-shadow: 0 0 0 6px rgba(74,222,128,0.1); }
        }
      `}</style>
    </div>
  );
};

export default EmployeeDashboard;