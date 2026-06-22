import React from 'react';
import { Link } from 'react-router-dom';

const StatCard = ({ title, value, subtitle, icon, color = 'violet', trend, className = '', to }) => {
  const colors = {
    violet: { bg: 'bg-violet-50', icon: 'bg-violet-100 text-violet-600', border: 'border-violet-100' },
    blue: { bg: 'bg-blue-50', icon: 'bg-blue-100 text-blue-600', border: 'border-blue-100' },
    emerald: { bg: 'bg-emerald-50', icon: 'bg-emerald-100 text-emerald-600', border: 'border-emerald-100' },
    amber: { bg: 'bg-amber-50', icon: 'bg-amber-100 text-amber-600', border: 'border-amber-100' },
    red: { bg: 'bg-red-50', icon: 'bg-red-100 text-red-600', border: 'border-red-100' },
    cyan: { bg: 'bg-cyan-50', icon: 'bg-cyan-100 text-cyan-600', border: 'border-cyan-100' },
    indigo: { bg: 'bg-indigo-50', icon: 'bg-indigo-100 text-indigo-600', border: 'border-indigo-100' },
    rose: { bg: 'bg-rose-50', icon: 'bg-rose-100 text-rose-600', border: 'border-rose-100' },
  };

  const c = colors[color] || colors.violet;

  const content = (
    <div className="flex items-start justify-between">
      <div className="flex-1">
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
        {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
        {trend !== undefined && (
          <div className={`flex items-center gap-1 mt-2 text-xs font-medium ${trend >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
            <span>{trend >= 0 ? '↑' : '↓'}</span>
            <span>{Math.abs(trend)}% vs last month</span>
          </div>
        )}
      </div>
      {icon && (
        <div className={`w-12 h-12 ${c.icon} rounded-xl flex items-center justify-center flex-shrink-0`}>
          {icon}
        </div>
      )}
    </div>
  );

  if (to) {
    return (
      <Link to={to} className={`bg-white rounded-2xl border border-gray-100 shadow-sm p-6 card-hover block hover:no-underline ${className}`}>
        {content}
      </Link>
    );
  }

  return (
    <div className={`bg-white rounded-2xl border border-gray-100 shadow-sm p-6 card-hover ${className}`}>
      {content}
    </div>
  );
};

export default StatCard;
