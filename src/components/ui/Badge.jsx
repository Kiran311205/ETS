import React from 'react';

const Badge = ({ children, className = '', variant = 'default', size = 'md' }) => {
  const sizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-xs',
    lg: 'px-3 py-1.5 text-sm',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 font-medium rounded-full border ${sizes[size]} ${className}`}
    >
      {children}
    </span>
  );
};

export default Badge;
