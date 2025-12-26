// components/shared/StatCard.tsx
import React from 'react';

export interface StatCardProps {
  label: string;
  value: string | number;
  icon?: string;
  trend?: number;
  trendLabel?: string;
  color?: 'blue' | 'green' | 'orange' | 'purple' | 'red';
  className?: string;
}

const colorMap = {
  blue: { bg: 'from-blue-50 to-cyan-50', border: 'border-blue-200', text: 'text-blue-600' },
  green: { bg: 'from-green-50 to-emerald-50', border: 'border-green-200', text: 'text-green-600' },
  orange: { bg: 'from-orange-50 to-red-50', border: 'border-orange-200', text: 'text-orange-600' },
  purple: { bg: 'from-purple-50 to-pink-50', border: 'border-purple-200', text: 'text-purple-600' },
  red: { bg: 'from-red-50 to-orange-50', border: 'border-red-200', text: 'text-red-600' },
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  icon,
  trend,
  trendLabel,
  color = 'blue',
  className = '',
}) => {
  const colors = colorMap[color];

  return (
    <div
      className={`bg-gradient-to-br ${colors.bg} rounded-xl p-6 border ${colors.border} hover:shadow-lg transition-all ${className}`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-600 text-sm font-semibold">{label}</p>
          <p className={`text-4xl font-bold ${colors.text} mt-2`}>{value}</p>
          {trend !== undefined && (
            <p className={`text-xs mt-2 ${trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {trend > 0 ? '↑' : '↓'} {trendLabel || `${Math.abs(trend)}%`}
            </p>
          )}
        </div>
        {icon && <p className="text-3xl">{icon}</p>}
      </div>
    </div>
  );
};
