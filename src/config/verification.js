// src/config/verification.js
// Centralized verification branding & normalization so the upcoming RushLine rebrand is a one-line swap.

// One-line swap for RushLine rebrand: change to 'RushLine Verified'
export const VERIFIED_BADGE_LABEL = 'DNA Verified';

export const UNVERIFIED_BADGE_LABEL = 'Athlete Submitted';

export const VERIFIED_TOOLTIP =
  'Metrics laser-timed and verified in person at an official clinic or combine.';

export const UNVERIFIED_TOOLTIP =
  'Profile metrics submitted by the athlete or family; not yet combine-verified.';

/**
 * Normalize a player's verification flag into a strict boolean.
 * Strictly returns true only when player.isVerified === true.
 */
export function isAthleteVerified(player) {
  return Boolean(player && player.isVerified === true);
}
/**
 * Determine whether an athlete is RushLine Verified.
 * Returns true if the athlete has:
 *  - explicit `isVerified === true`, OR
 *  - `isVerified` is unset and the athlete has legacy clinic/combine records
 *    (`combineHistory`, `speedVerifications`, `combineEvent`, `verifiedEvent`,
 *    `combineLocation`, or `combineDate`).
 * Explicit `isVerified === false` always returns false ("Athlete Submitted").
 */
export function isAthleteVerified(player) {
  if (!player || typeof player !== 'object') return false;

  if (player.isVerified === true) return true;
  if (player.isVerified === false) return false;

  if (Array.isArray(player.combineHistory) && player.combineHistory.length > 0) {
    return true;
  }
  // ...keep the rest of your legacy checks unchanged
/**
 * Format an optional verified combine event label for profile headers
 * (e.g., "Nov 2026 Combine" or "Horseshoe Lake Turf, NJ").
 */
export function getVerifiedEventAttribution(player) {
  if (!isAthleteVerified(player)) return '';

  if (typeof player.verifiedEvent === 'string' && player.verifiedEvent.trim()) {
    return player.verifiedEvent.trim();
  }

  const eventName =
    (typeof player.combineEvent?.name === 'string' && player.combineEvent.name.trim()) ||
    (typeof player.combineEvent?.location === 'string' && player.combineEvent.location.trim()) ||
    (typeof player.combineLocation === 'string' && player.combineLocation.trim()) ||
    '';

  const rawDate =
    (typeof player.combineEvent?.date === 'string' && player.combineEvent.date.trim()) ||
    (typeof player.combineDate === 'string' && player.combineDate.trim()) ||
    (Array.isArray(player.combineHistory) && player.combineHistory.length > 0
      ? String(player.combineHistory[player.combineHistory.length - 1]?.date || '').trim()
      : '');

  let formattedDate = '';
  if (rawDate) {
    const parsed = new Date(rawDate);
    if (!Number.isNaN(parsed.getTime())) {
      formattedDate = parsed.toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      });
    } else {
      formattedDate = rawDate;
    }
  }

  if (formattedDate && eventName) {
    if (eventName.toLowerCase().includes(formattedDate.toLowerCase())) {
      return eventName;
    }
    return `${formattedDate} \u2022 ${eventName}`;
  }

  return eventName || formattedDate || '';
}