// components/shared/Badge.tsx
import React from 'react';

export interface BadgeProps {
  label: string;
  variant?: 'primary' | 'success' | 'warning' | 'error' | 'info' | 'gray';
  size?: 'sm' | 'md';
  icon?: string;
  className?: string;
}

const variantMap = {
  primary: 'bg-blue-100 text-blue-800',
  success: 'bg-green-100 text-green-800',
  warning: 'bg-yellow-100 text-yellow-800',
  error: 'bg-red-100 text-red-800',
  info: 'bg-indigo-100 text-indigo-800',
  gray: 'bg-gray-100 text-gray-800',
};

const sizeMap = {
  sm: 'px-2 py-1 text-xs',
  md: 'px-3 py-1.5 text-sm',
};

export const Badge: React.FC<BadgeProps> = ({
  label,
  variant = 'gray',
  size = 'md',
  icon,
  className = '',
}) => {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-semibold ${variantMap[variant]} ${sizeMap[size]} ${className}`}
    >
      {icon && <span>{icon}</span>}
      {label}
    </span>
  );
};
