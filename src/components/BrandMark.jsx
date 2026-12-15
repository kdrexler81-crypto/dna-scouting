// src/components/BrandMark.jsx
import React from 'react';
import { BRAND_ATTRIBUTION } from '../config/site';

/**
 * RushLine Ratings RL monogram with Electric Cyan flag-R ribbon emblem.
 * theme="dark": crisp white + Electric Cyan on Midnight Navy surfaces.
 * theme="light": Midnight Navy + darkened cyan/teal on white/light surfaces (WCAG AA).
 */
export const RushLineMonogram = ({
  theme = 'dark',
  className = 'h-8 w-auto',
  decorative = true,
}) => {
  const letterFill = theme === 'dark' ? '#FFFFFF' : '#0B162C';
  const accentFill = theme === 'dark' ? '#00E5FF' : '#0891B2';

  return (
    <svg
      viewBox="0 0 64 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden={decorative ? 'true' : undefined}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : 'RushLine Ratings monogram'}
    >
      {/* Flag-R left ribbon stem with swallowtail notch */}
      <path d="M11 4L18 9L11.5 39L7.5 34.5L3 38.5L10.5 7.5L8.5 4H11Z" fill={accentFill} />
      {/* R bowl & leg */}
      <path
        d="M11 4H28.5C34.2 4 37.5 7.4 36.4 13.4C35.6 17.7 32.8 20.6 28.4 21.7L33.8 34H25.2L20.5 22.8H16.2L17.6 16.4H24.6C27.1 16.4 28.6 15.2 29 13C29.4 10.9 28.2 9.8 25.8 9.8H18.2L11 4Z"
        fill={letterFill}
      />
      {/* L stem & base */}
      <path
        d="M40.5 4H49.2L44.2 27.6H53.8L57.5 30.8L53.8 34H34.2L40.5 4Z"
        fill={letterFill}
      />
      {/* Electric Cyan forward chevron */}
      <path d="M51 23H57.2L62.5 30.5L55 38H48.8L56.2 30.5L51 23Z" fill={accentFill} />
    </svg>
  );
};

/**
 * RushLine Ratings lockup with flag-R emblem on RushLine and clean typography on Ratings.
 */
export const RushLineWordmark = ({
  theme = 'dark',
  size = 'md',
  showAttribution = false,
  className = '',
}) => {
  const isDark = theme === 'dark';
  const titleSize =
    size === 'lg'
      ? 'text-xl sm:text-2xl'
      : size === 'sm'
      ? 'text-sm sm:text-base'
      : 'text-base sm:text-lg';
  const monogramSize =
    size === 'lg'
      ? 'h-9 sm:h-10 w-auto'
      : size === 'sm'
      ? 'h-6 w-auto'
      : 'h-7 sm:h-8 w-auto';

  return (
    <span className={`inline-flex items-center gap-2.5 min-w-0 ${className}`}>
      <RushLineMonogram theme={theme} className={`${monogramSize} shrink-0`} />
      <span className="flex flex-col leading-none min-w-0 text-left">
        <span
          className={`${titleSize} font-black tracking-tight uppercase whitespace-nowrap`}
          style={{ fontFamily: "'Outfit', 'Inter', sans-serif" }}
        >
          <span className={isDark ? 'text-white' : 'text-[#0B162C]'}>RushLine</span>{' '}
          <span className={isDark ? 'text-[#00E5FF]' : 'text-[#0E7490]'}>Ratings</span>
        </span>
        {showAttribution && (
          <span
            className={`text-[10px] font-bold uppercase tracking-[0.14em] mt-1 whitespace-nowrap ${
              isDark ? 'text-slate-300' : 'text-slate-500'
            }`}
          >
            {BRAND_ATTRIBUTION}
          </span>
        )}
      </span>
    </span>
  );
};
