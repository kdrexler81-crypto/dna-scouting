#!/usr/bin/env node
// scripts/backfillVerifiedFlags.mjs
// Safe, dry-run-first script to backfill `isVerified: true` (and `verifiedEvent`)
// on legacy combine-tested athletes in /artifacts/{appId}/public/data/players.
//
// Usage (PowerShell):
//   Dry run (default, zero writes):
//     node scripts/backfillVerifiedFlags.mjs --app-id="<VITE_FIREBASE_APP_ID>" --project-id="dna-ranking-app"
//   Apply writes + re-sync public_leaderboard/preview:
//     node scripts/backfillVerifiedFlags.mjs --app-id="<VITE_FIREBASE_APP_ID>" --project-id="dna-ranking-app" --apply --sync-preview

import { createRequire } from 'node:module';

const functionsRequire = createRequire(new URL('../functions/package.json', import.meta.url));

let admin;
try {
  admin = functionsRequire('firebase-admin');
} catch (err) {
  if (err?.code === 'MODULE_NOT_FOUND') {
    console.error(
      'Missing functions dependencies (firebase-admin not found). Run `npm --prefix functions install` and retry.'
    );
    process.exit(1);
  }
  throw err;
}

const { assertSafeId } = functionsRequire('./securityHelpers.js');
const {
  extractVerifiedEvent,
  syncLeaderboardPreviewForApp,
} = functionsRequire('./leaderboardPreview.js');

function getArgValue(prefix) {
  return process.argv
    .find((arg) => arg.startsWith(prefix))
    ?.split('=')
    .slice(1)
    .join('=');
}

const rawAppId =
  getArgValue('--app-id=') || process.env.DNA_APP_ID || process.env.VITE_FIREBASE_APP_ID || '';
const projectId =
  getArgValue('--project-id=') ||
  process.env.GOOGLE_CLOUD_PROJECT ||
  process.env.GCLOUD_PROJECT ||
  '';
const isApply = process.argv.includes('--apply');
const shouldSyncPreview = process.argv.includes('--sync-preview');

if (!rawAppId) {
  console.error(
    'Missing appId. Pass --app-id="<FIREBASE_APP_ID>" or set DNA_APP_ID in your environment.'
  );
  process.exit(1);
}

const cleanAppId = assertSafeId(rawAppId, 'appId');

if (admin.apps.length === 0) {
  admin.initializeApp(projectId ? { projectId } : undefined);
}

const db = admin.firestore();

function detectCombineSignals(data) {
  const signals = [];
  if (Array.isArray(data?.combineHistory) && data.combineHistory.length > 0) {
    signals.push(`combineHistory(${data.combineHistory.length})`);
  }
  if (
    data?.speedVerifications &&
    typeof data.speedVerifications === 'object' &&
    Object.keys(data.speedVerifications).length > 0
  ) {
    signals.push(`speedVerifications(${Object.keys(data.speedVerifications).length})`);
  }
  if (
    data?.combineEvent &&
    typeof data.combineEvent === 'object' &&
    (data.combineEvent.name || data.combineEvent.location || data.combineEvent.date)
  ) {
    signals.push('combineEvent');
  }
  return signals;
}

try {
  const playersRef = db.collection(`artifacts/${cleanAppId}/public/data/players`);
  const snap = await playersRef.get();

  const stats = {
    mode: isApply ? 'APPLY' : 'DRY_RUN',
    totalDocs: snap.size,
    alreadyVerified: 0,
    explicitlyUnverifiedSkipped: 0,
    noCombineSignals: 0,
    candidates: 0,
  };

  const candidates = [];

  for (const docSnap of snap.docs) {
    const data = docSnap.data() || {};

    if (data.isVerified === true) {
      stats.alreadyVerified += 1;
      continue;
    }
    if (data.isVerified === false) {
      stats.explicitlyUnverifiedSkipped += 1;
      continue;
    }

    const signals = detectCombineSignals(data);
    if (signals.length === 0) {
      stats.noCombineSignals += 1;
      continue;
    }

    const derivedEvent = extractVerifiedEvent({ ...data, isVerified: true });
    candidates.push({
      ref: docSnap.ref,
      id: docSnap.id,
      name: data.name || 'Athlete',
      signals,
      verifiedEvent: derivedEvent,
    });
  }

  stats.candidates = candidates.length;

  console.log('\n--- Legacy Verification Backfill Summary ---');
  console.log(JSON.stringify(stats, null, 2));

  if (candidates.length > 0) {
    console.log('\nCandidates to mark isVerified: true:');
    console.table(
      candidates.map((c) => ({
        id: c.id,
        name: c.name,
        signals: c.signals.join(', '),
        verifiedEvent: c.verifiedEvent || '(none)',
      }))
    );
  }

  if (!isApply) {
    console.log('\nDry run complete. No Firestore documents were modified.');
    console.log('Re-run with --apply (and optionally --sync-preview) to commit these updates.');
    process.exit(0);
  }

  // Commit in chunks of 400 (safely below Firestore's 500-op batch limit)
  const CHUNK_SIZE = 400;
  for (let i = 0; i < candidates.length; i += CHUNK_SIZE) {
    const batch = db.batch();
    const chunk = candidates.slice(i, i + CHUNK_SIZE);
    for (const c of chunk) {
      const update = { isVerified: true };
      if (c.verifiedEvent) {
        update.verifiedEvent = c.verifiedEvent;
      }
      batch.update(c.ref, update);
    }
    await batch.commit();
  }

  console.log(`\nUpdated ${candidates.length} athlete document(s).`);

  if (shouldSyncPreview) {
    const preview = await syncLeaderboardPreviewForApp(db, cleanAppId);
    console.log(
      'Re-synced public_leaderboard/preview:',
      JSON.stringify(
        {
          totalActive: preview.totalActive,
          verifiedCount: preview.verifiedCount,
          topFiveCount: preview.topFive.length,
          updatedAt: preview.updatedAt,
        },
        null,
        2
      )
    );
  } else {
    console.log(
      'Tip: Run `node scripts/backfillLeaderboardPreview.mjs --app-id="' +
        cleanAppId +
        '"` to refresh public_leaderboard/preview.'
    );
  }
} catch (err) {
  console.error('Backfill failed:', err?.message || 'Unknown error');
  process.exit(1);
}