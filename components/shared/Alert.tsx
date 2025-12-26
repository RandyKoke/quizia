// components/shared/Alert.tsx
import React from 'react';

export interface AlertProps {
  type: 'success' | 'error' | 'warning' | 'info';
  title?: string;
  message: string;
  onClose?: () => void;
  className?: string;
}

const typeMap = {
  success: {
    bg: 'bg-green-50',
    border: 'border-green-200',
    text: 'text-green-800',
    icon: '✅',
  },
  error: {
    bg: 'bg-red-50',
    border: 'border-red-200',
    text: 'text-red-800',
    icon: '❌',
  },
  warning: {
    bg: 'bg-yellow-50',
    border: 'border-yellow-200',
    text: 'text-yellow-800',
    icon: '⚠️',
  },
  info: {
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    text: 'text-blue-800',
    icon: 'ℹ️',
  },
};

export const Alert: React.FC<AlertProps> = ({
  type,
  title,
  message,
  onClose,
  className = '',
}) => {
  const config = typeMap[type];

  return (
    <div
      className={`${config.bg} border ${config.border} rounded-lg p-4 ${className}`}
      role="alert"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="text-xl">{config.icon}</span>
          <div>
            {title && <p className={`font-bold ${config.text}`}>{title}</p>}
            <p className={`text-sm ${config.text}`}>{message}</p>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className={`text-xl hover:opacity-70 transition-opacity ${config.text}`}
            aria-label="Fermer l'alerte"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
};
