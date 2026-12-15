// src/config/verification.js
// Centralized verification branding & legacy-safe normalization for RushLine Ratings.

export const VERIFIED_BADGE_LABEL = 'RushLine Verified';

export const UNVERIFIED_BADGE_LABEL = 'Athlete Submitted';

export const VERIFIED_TOOLTIP =
  'Metrics laser-timed and verified in person at an official clinic or combine.';

export const UNVERIFIED_TOOLTIP =
  'Profile metrics submitted by the athlete or family; not yet combine-verified.';

function hasNonEmptySpeedVerifications(sv) {
  if (!sv) return false;
  if (Array.isArray(sv)) return sv.length > 0;
  if (typeof sv === 'object') {
    return Object.values(sv).some(
      (v) => v !== null && v !== undefined && String(v).trim() !== ''
    );
  }
  return false;
}

function hasCombineEventMarker(player) {
  if (typeof player.verifiedEvent === 'string' && player.verifiedEvent.trim()) {
    return true;
  }
  if (typeof player.combineLocation === 'string' && player.combineLocation.trim()) {
    return true;
  }
  if (typeof player.combineDate === 'string' && player.combineDate.trim()) {
    return true;
  }
  if (typeof player.combineEvent === 'string' && player.combineEvent.trim()) {
    return true;
  }
  if (player.combineEvent && typeof player.combineEvent === 'object') {
    const { name, location, date } = player.combineEvent;
    if (
      (typeof name === 'string' && name.trim()) ||
      (typeof location === 'string' && location.trim()) ||
      (typeof date === 'string' && date.trim())
    ) {
      return true;
    }
  }
  return false;
}

/**
 * Determine whether an athlete is RushLine Verified.
 * Returns true if the athlete has:
 *  - explicit `isVerified === true`, OR
 *  - legacy clinic/combine records (`combineHistory`, `speedVerifications`,
 *    `combineEvent`, `verifiedEvent`, `combineLocation`, or `combineDate`).
 * Free-signup athletes without clinic records (or with `isVerified === false`
 * and no clinic records) return false ("Athlete Submitted").
 */
export function isAthleteVerified(player) {
  if (!player || typeof player !== 'object') return false;

  if (player.isVerified === true) return true;

  if (Array.isArray(player.combineHistory) && player.combineHistory.length > 0) {
    return true;
  }

  if (hasNonEmptySpeedVerifications(player.speedVerifications)) {
    return true;
  }

  if (hasCombineEventMarker(player)) {
    return true;
  }

  return false;
}

/**
 * Detect when public_leaderboard/preview was generated before legacy clinic athletes
 * were backfilled with `isVerified: true` (totalActive > 0, verifiedCount === 0,
 * and rated topFive entries exist).
 */
export function isPreviewUnbackfilled(preview) {
  if (!preview || typeof preview !== 'object') return false;
  const total = Number(preview.totalActive) || 0;
  const verified = Number(preview.verifiedCount) || 0;
  const topFive = Array.isArray(preview.topFive) ? preview.topFive : [];
  return total > 0 && verified === 0 && topFive.some((entry) => Number(entry?.overallRating) > 0);
}

/**
 * Resolve verified status for a sanitized public_leaderboard/preview entry.
 * Respects exact `isVerified` flags once preview has been backfilled (verifiedCount > 0),
 * while safely recognizing rated legacy clinic athletes if preview has not yet been backfilled.
 */
export function isPreviewEntryVerified(entry, preview) {
  if (isAthleteVerified(entry)) return true;
  if (isPreviewUnbackfilled(preview) && Number(entry?.overallRating) > 0) {
    return true;
  }
  return false;
}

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
