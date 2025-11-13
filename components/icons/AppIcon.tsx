
import React from 'react';

const AppIcon: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <svg 
      className={className} 
      viewBox="0 0 100 100" 
      xmlns="http://www.w3.org/2000/svg" 
      fill="currentColor"
    >
      <defs>
        <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{stopColor: 'rgb(99, 102, 241)', stopOpacity: 1}} />
          <stop offset="100%" style={{stopColor: 'rgb(139, 92, 246)', stopOpacity: 1}} />
        </linearGradient>
      </defs>
      <path 
        d="M50 5 C25.16 5 5 25.16 5 50 C5 74.84 25.16 95 50 95 C74.84 95 95 74.84 95 50 C95 25.16 74.84 5 50 5 Z M72.5 40 L45 67.5 L27.5 50 L35 42.5 L45 52.5 L65 32.5 L72.5 40 Z" 
        fill="url(#grad1)"
      />
    </svg>
  );
};

export default AppIcon;
