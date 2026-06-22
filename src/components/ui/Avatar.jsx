import React from 'react';
import { getInitials, getAvatarColor } from '../../utils/helpers';

const sizes = {
  xs: 'w-6 h-6 text-xs',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
  xl: 'w-16 h-16 text-xl',
  '2xl': 'w-20 h-20 text-2xl',
};

const Avatar = ({ name, src, size = 'md', className = '', status }) => {
  const initials = getInitials(name);
  const colorClass = getAvatarColor(name);

  const statusColors = {
    online: 'bg-emerald-400',
    break: 'bg-amber-400',
    offline: 'bg-gray-400',
  };

  return (
    <div className={`relative inline-flex flex-shrink-0 ${className}`}>
      {src ? (
        <img
          src={src}
          alt={name}
          className={`${sizes[size]} rounded-full object-cover`}
        />
      ) : (
        <div
          className={`${sizes[size]} ${colorClass} rounded-full flex items-center justify-center text-white font-semibold select-none`}
        >
          {initials}
        </div>
      )}
      {status && (
        <span
          className={`absolute bottom-0 right-0 block rounded-full ring-2 ring-white ${statusColors[status] || 'bg-gray-400'}`}
          style={{ width: '30%', height: '30%', minWidth: '8px', minHeight: '8px' }}
        />
      )}
    </div>
  );
};

export default Avatar;
