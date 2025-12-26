// components/shared/Loading.tsx
import React from 'react';

export interface LoadingProps {
  size?: 'sm' | 'md' | 'lg';
  message?: string;
  fullScreen?: boolean;
  className?: string;
}

const sizeMap = {
  sm: 'text-2xl',
  md: 'text-4xl',
  lg: 'text-6xl',
};

export const Loading: React.FC<LoadingProps> = ({
  size = 'md',
  message = 'Chargement...',
  fullScreen = false,
  className = '',
}) => {
  const content = (
    <div className={`flex flex-col items-center justify-center gap-4 ${className}`}>
      <div className={`animate-spin ${sizeMap[size]}`}>⏳</div>
      {message && <p className="text-gray-600 font-semibold">{message}</p>}
    </div>
  );

  if (fullScreen) {
    return <div className="flex items-center justify-center min-h-screen">{content}</div>;
  }

  return content;
};
