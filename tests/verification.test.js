// tests/verification.test.js
import { describe, it, expect } from 'vitest';
import {
  isAthleteVerified,
  isPreviewUnbackfilled,
  isPreviewEntryVerified,
  getVerifiedEventAttribution,
} from '../src/config/verification';

describe('RushLine Verification Helper — isAthleteVerified()', () => {
  it('returns true when isVerified === true', () => {
    expect(isAthleteVerified({ isVerified: true })).toBe(true);
    expect(isAthleteVerified({ name: 'Maya', isVerified: true })).toBe(true);
  });

  it('returns true for legacy clinic athletes with combineHistory, speedVerifications, or combineEvent/location/date and no isVerified boolean', () => {
    expect(
      isAthleteVerified({
        name: 'Legacy Combine Athlete',
        combineHistory: [{ date: '2026-04-12', location: 'Horseshoe Lake Turf, NJ', dnaScore: 8.9 }],
      })
    ).toBe(true);

    expect(
      isAthleteVerified({
        name: 'Laser Verified Athlete',
        speedVerifications: { sprint: 'laser', mph: 'laser' },
      })
    ).toBe(true);

    expect(
      isAthleteVerified({
        name: 'Array Speed Verification Athlete',
        speedVerifications: [{ metric: 'sprint', method: 'laser' }],
      })
    ).toBe(true);

    expect(
      isAthleteVerified({
        name: 'Combine Event Object Athlete',
        combineEvent: { location: 'Northern NJ Clinic', date: '2026-05-01' },
      })
    ).toBe(true);

    expect(
      isAthleteVerified({
        name: 'Verified Event String Athlete',
        verifiedEvent: 'Nov 2026 Combine',
      })
    ).toBe(true);

    expect(
      isAthleteVerified({
        name: 'Combine Location Athlete',
        combineLocation: 'Horseshoe Lake Turf',
      })
    ).toBe(true);
  });

  it('returns false ("Athlete Submitted") for fresh free-signup athletes without verified flag or clinic markers', () => {
    expect(isAthleteVerified(null)).toBe(false);
    expect(isAthleteVerified(undefined)).toBe(false);
    expect(isAthleteVerified({})).toBe(false);
    expect(isAthleteVerified({ name: 'New Signup', isVerified: false })).toBe(false);
    expect(isAthleteVerified({ name: 'String Flag Spoof', isVerified: 'true' })).toBe(false);
    expect(
      isAthleteVerified({
        name: 'Self Submitted Athlete',
        isVerified: false,
        combineHistory: [],
        speedVerifications: {},
        combineEvent: {},
      })
    ).toBe(false);

    // Malformed speedVerifications arrays must never falsely mark an athlete as RushLine Verified
    expect(isAthleteVerified({ name: 'Blank String Array', speedVerifications: [''] })).toBe(false);
    expect(isAthleteVerified({ name: 'Whitespace Array', speedVerifications: ['   '] })).toBe(false);
    expect(isAthleteVerified({ name: 'Null Array', speedVerifications: [null] })).toBe(false);
    expect(isAthleteVerified({ name: 'Empty Object Array', speedVerifications: [{}] })).toBe(false);
    expect(
      isAthleteVerified({ name: 'Valid Non-Empty Array', speedVerifications: ['laser'] })
    ).toBe(true);
  });

  it('handles un-backfilled vs. backfilled public_leaderboard/preview entries safely', () => {
    const unbackfilledPreview = {
      totalActive: 42,
      verifiedCount: 0,
      topFive: [
        { rank: 1, playerId: 'p1', displayName: 'Harper', overallRating: 9.3, isVerified: false },
      ],
    };
    expect(isPreviewUnbackfilled(unbackfilledPreview)).toBe(true);
    expect(isPreviewEntryVerified(unbackfilledPreview.topFive[0], unbackfilledPreview)).toBe(true);

    const backfilledPreview = {
      totalActive: 7,
      verifiedCount: 3,
      topFive: [
        { rank: 1, playerId: 'p1', displayName: 'Verified Athlete', overallRating: 9.5, isVerified: true },
        { rank: 2, playerId: 'p2', displayName: 'Unverified Athlete', overallRating: 9.1, isVerified: false },
      ],
    };
    expect(isPreviewUnbackfilled(backfilledPreview)).toBe(false);
    expect(isPreviewEntryVerified(backfilledPreview.topFive[0], backfilledPreview)).toBe(true);
    expect(isPreviewEntryVerified(backfilledPreview.topFive[1], backfilledPreview)).toBe(false);
  });

  it('formats verified event attribution for legacy clinic athletes', () => {
    expect(
      getVerifiedEventAttribution({
        combineEvent: { location: 'Horseshoe Lake Turf, NJ', date: '2026-04-12' },
      })
    ).toBe('Apr 2026 • Horseshoe Lake Turf, NJ');
  });
});
