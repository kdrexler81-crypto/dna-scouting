// src/components/VerificationBadge.jsx
import React from 'react';
import {
  VERIFIED_BADGE_LABEL,
  UNVERIFIED_BADGE_LABEL,
  VERIFIED_TOOLTIP,
  UNVERIFIED_TOOLTIP,
  isAthleteVerified,
} from '../config/verification';

/**
 * Perfect Game-style light-mode verification pill:
 * - Verified: high-contrast navy/cyan checkmark pill
 * - Unverified: muted neutral slate outline pill
 */
export const VerificationBadge = ({
  player,
  isVerified,
  eventLabel = '',
  size = 'sm',
  className = '',
}) => {
  const verified =
    typeof isVerified === 'boolean' ? isVerified : isAthleteVerified(player);

  const label = verified ? VERIFIED_BADGE_LABEL : UNVERIFIED_BADGE_LABEL;
  const tooltip = verified ? VERIFIED_TOOLTIP : UNVERIFIED_TOOLTIP;
  const cleanEvent = verified && typeof eventLabel === 'string' ? eventLabel.trim() : '';

  const sizeClasses =
    size === 'md'
      ? 'text-[11px] px-2.5 py-1 gap-1.5'
      : 'text-[10px] px-2 py-0.5 gap-1';

  const pillClasses = verified
    ? 'bg-[#0f172a] text-cyan-200 border border-[#0e7490] shadow-2xs'
    : 'bg-white text-slate-600 border border-slate-300';

  return (
    <span
      data-testid={verified ? 'verification-badge-verified' : 'verification-badge-unverified'}
      title={tooltip}
      aria-label={`${label}${cleanEvent ? ` \u2014 ${cleanEvent}` : ''}. ${tooltip}`}
      className={`inline-flex items-center font-extrabold uppercase tracking-wider rounded-full whitespace-nowrap leading-none select-none max-w-full ${sizeClasses} ${pillClasses} ${className}`}
    >
      {verified && (
        <svg
          viewBox="0 0 16 16"
          width={size === 'md' ? 13 : 11}
          height={size === 'md' ? 13 : 11}
          aria-hidden="true"
          className="text-cyan-400 shrink-0"
          fill="none"
        >
          <circle cx="8" cy="8" r="7" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M4.8 8.2L7 10.4L11.4 5.8"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
      <span className="truncate">
        {label}
        {cleanEvent ? (
          <span className="font-semibold normal-case tracking-normal text-cyan-100/90">
            {' \u2022 '}
            {cleanEvent}
          </span>
        ) : null}
      </span>
    </span>
  );
};
