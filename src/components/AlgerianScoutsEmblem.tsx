import React from 'react';
import type { ScoutRank } from '../types/scout';

interface EmblemProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_MAP: Record<NonNullable<EmblemProps['size']>, string> = {
  sm: 'w-9 h-10',
  md: 'w-12 h-14',
  lg: 'w-20 h-22',
  xl: 'w-28 h-32',
};

export const AlgerianScoutsEmblem: React.FC<EmblemProps> = ({
  size = 'md',
  className = '',
}) => {
  return (
    <svg
      viewBox="0 0 360 400"
      role="img"
      aria-label="شعار الكشافة الإسلامية الجزائرية"
      className={`${SIZE_MAP[size]} shrink-0 ${className}`}
    >
      <defs>
        <linearGradient id="sma-shield-red" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#D41432" />
          <stop offset="100%" stopColor="#A60D24" />
        </linearGradient>
        <linearGradient id="sma-crescent-green" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#007A3D" />
          <stop offset="100%" stopColor="#005229" />
        </linearGradient>
        <linearGradient id="sma-gold-trim" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="50%" stopColor="#EAB308" />
          <stop offset="100%" stopColor="#CA8A04" />
        </linearGradient>
      </defs>

      {/* Outer Shield */}
      <path
        d="M 52,32 L 308,32 L 308,186 C 308,274 238,332 180,362 C 122,332 52,274 52,186 Z"
        fill="url(#sma-gold-trim)"
      />
      <path
        d="M 58,38 L 302,38 L 302,185 C 302,268 235,323 180,352 C 125,323 58,268 58,185 Z"
        fill="#FFFFFF"
      />
      <path
        d="M 64,44 L 296,44 L 296,184 C 296,263 232,315 180,343 C 128,315 64,263 64,184 Z"
        fill="url(#sma-shield-red)"
      />

      {/* Top Title */}
      <rect x="74" y="54" width="212" height="34" rx="6" fill="#005E2E" stroke="#FDE047" strokeWidth="1.5" />
      <text
        x="180"
        y="76"
        fill="#FFFFFF"
        fontSize="15"
        fontWeight="700"
        fontFamily="Cairo, Tahoma, sans-serif"
        textAnchor="middle"
      >
        الكشافة الإسلامية الجزائرية
      </text>

      {/* Five-Petaled White Jasmine Flower */}
      <g transform="translate(180, 152)">
        <path
          d="M 0,-6 C -16,-24 -22,-54 0,-60 C 22,-54 16,-24 0,-6 Z"
          fill="#FFFFFF"
          stroke="#005229"
          strokeWidth="2"
          transform="rotate(0)"
        />
        <path
          d="M 0,-6 C -16,-24 -22,-54 0,-60 C 22,-54 16,-24 0,-6 Z"
          fill="#FFFFFF"
          stroke="#005229"
          strokeWidth="2"
          transform="rotate(72)"
        />
        <path
          d="M 0,-6 C -16,-24 -22,-54 0,-60 C 22,-54 16,-24 0,-6 Z"
          fill="#FFFFFF"
          stroke="#005229"
          strokeWidth="2"
          transform="rotate(144)"
        />
        <path
          d="M 0,-6 C -16,-24 -22,-54 0,-60 C 22,-54 16,-24 0,-6 Z"
          fill="#FFFFFF"
          stroke="#005229"
          strokeWidth="2"
          transform="rotate(216)"
        />
        <path
          d="M 0,-6 C -16,-24 -22,-54 0,-60 C 22,-54 16,-24 0,-6 Z"
          fill="#FFFFFF"
          stroke="#005229"
          strokeWidth="2"
          transform="rotate(288)"
        />
        <circle cx="0" cy="0" r="12" fill="#006633" stroke="#FDE047" strokeWidth="2" />
        <circle cx="0" cy="0" r="5" fill="#FDE047" />
      </g>

      {/* Green Crescent with Motto */}
      <g transform="translate(180, 212)">
        <path
          d="M -74,-18 A 76,76 0 0,0 74,-18 A 66,52 0 0,1 -74,-18 Z"
          fill="url(#sma-crescent-green)"
          stroke="#FFFFFF"
          strokeWidth="2.2"
        />
        <text
          x="0"
          y="43"
          fill="#FDE047"
          fontSize="18"
          fontWeight="700"
          fontFamily="Cairo, Tahoma, sans-serif"
          textAnchor="middle"
        >
          كن مستعداً
        </text>
      </g>

      {/* White Bottom Ribbon: الجزائر */}
      <g transform="translate(180, 302)">
        <path d="M -96,-14 L -116,-4 L -102,16 L -82,12 Z" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.2" />
        <path d="M 96,-14 L 116,-4 L 102,16 L 82,12 Z" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.2" />
        <path
          d="M -94,-18 Q 0,-6 94,-18 L 90,14 Q 0,26 -90,14 Z"
          fill="#FFFFFF"
          stroke="#005229"
          strokeWidth="2"
        />
        <text
          x="0"
          y="6"
          fill="#C8102E"
          fontSize="21"
          fontWeight="700"
          fontFamily="Cairo, Tahoma, sans-serif"
          textAnchor="middle"
        >
          الجزائر
        </text>
      </g>
    </svg>
  );
};

interface RankInsigniaProps {
  rank: ScoutRank;
  className?: string;
}

export const RankInsigniaIcon: React.FC<RankInsigniaProps> = ({
  rank,
  className = 'w-5 h-5',
}) => {
  switch (rank) {
    case 'قائد':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 2L14.8 7.6L21 8.5L16.5 12.9L17.6 19L12 16.1L6.4 19L7.5 12.9L3 8.5L9.2 7.6L12 2Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M7 21H17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'جوال':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M14.8 9.2L13.2 13.2L9.2 14.8L10.8 10.8L14.8 9.2Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'كشاف متقدم':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M5 16L12 9L19 16" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M5 11L12 4L19 11" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M8 20H16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'كشاف':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 4L19 17H5L12 4Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M12 10V17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'شبل':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="13" r="6" stroke="currentColor" strokeWidth="1.8" />
          <path d="M8.5 8L7 5.5M15.5 8L17 5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="10" cy="12.5" r="0.9" fill="currentColor" />
          <circle cx="14" cy="12.5" r="0.9" fill="currentColor" />
        </svg>
      );
  }
};
