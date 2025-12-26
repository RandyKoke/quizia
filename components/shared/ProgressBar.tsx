// components/shared/ProgressBar.tsx
import React from 'react';

export interface ProgressBarProps {
  value: number;
  max: number;
  color?: 'blue' | 'green' | 'red' | 'orange' | 'purple';
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
  showLabel?: boolean;
  className?: string;
}

const colorMap = {
  blue: 'bg-gradient-to-r from-blue-500 to-cyan-600',
  green: 'bg-gradient-to-r from-green-500 to-emerald-600',
  red: 'bg-gradient-to-r from-red-500 to-orange-600',
  orange: 'bg-gradient-to-r from-orange-500 to-red-600',
  purple: 'bg-gradient-to-r from-purple-500 to-pink-600',
};

const sizeMap = {
  sm: 'h-1.5',
  md: 'h-2',
  lg: 'h-3',
};

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max,
  color = 'blue',
  size = 'md',
  animated = true,
  showLabel = false,
  className = '',
}) => {
  const percentage = Math.min((value / max) * 100, 100);

  return (
    <div className={`w-full ${className}`}>
      <div className={`w-full bg-gray-200 rounded-full overflow-hidden ${sizeMap[size]}`}>
        <div
          className={`${colorMap[color]} ${sizeMap[size]} ${
            animated ? 'transition-all duration-500' : ''
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showLabel && (
        <p className="text-sm font-semibold text-gray-700 mt-1">{Math.round(percentage)}%</p>
      )}
    </div>
  );
};
