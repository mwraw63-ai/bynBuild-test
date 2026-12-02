import React from 'react';

interface BrandLogoProps {
  size?: number;
  className?: string;
  animateSweep?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 44,
  className = '',
  animateSweep = false,
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="medarGrad" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#35C7D0" />
          <stop offset="55%" stopColor="#16A6B5" />
          <stop offset="100%" stopColor="#0A5C68" />
        </linearGradient>
        <linearGradient id="medarGlass" x1="16" y1="12" x2="48" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F3F7F7" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#A8BEC1" stopOpacity="0.55" />
        </linearGradient>
      </defs>

      {/* Outer orbital ring */}
      <circle
        cx="32"
        cy="32"
        r="27"
        stroke="url(#medarGrad)"
        strokeWidth="2"
        strokeOpacity="0.7"
      />

      {/* Inner octagonal geometric compass */}
      <polygon
        points="32,8 49,15 56,32 49,49 32,56 15,49 8,32 15,15"
        stroke="url(#medarGrad)"
        strokeWidth="1.6"
        fill="rgba(6, 49, 58, 0.55)"
      />

      {/* Four-point astrolabe star */}
      <path
        d="M32 14L37.5 26.5L50 32L37.5 37.5L32 50L26.5 37.5L14 32L26.5 26.5L32 14Z"
        fill="url(#medarGrad)"
        fillOpacity="0.28"
        stroke="url(#medarGlass)"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      {/* Center luminous core */}
      <circle cx="32" cy="32" r="4.5" fill="#F3F7F7" />
      <circle cx="32" cy="32" r="8.5" stroke="#35C7D0" strokeWidth="1.2" strokeOpacity="0.65" />

      {animateSweep && (
        <circle
          cx="32"
          cy="32"
          r="27"
          stroke="#35C7D0"
          strokeWidth="2.4"
          strokeDasharray="36 134"
          strokeLinecap="round"
          className="origin-center animate-spin"
          style={{ animationDuration: '5s' }}
        />
      )}
    </svg>
  );
};
