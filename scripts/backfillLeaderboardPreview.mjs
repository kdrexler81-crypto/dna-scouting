#!/usr/bin/env node
// scripts/backfillLeaderboardPreview.mjs
// One-time operator script to seed /artifacts/{appId}/public/data/public_leaderboard/preview.
// Usage (PowerShell):
//   node scripts/backfillLeaderboardPreview.mjs --app-id="<VITE_FIREBASE_APP_ID>"
// Requires GOOGLE_APPLICATION_CREDENTIALS or Application Default Credentials (gcloud auth application-default login).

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
const { syncLeaderboardPreviewForApp } = functionsRequire('./leaderboardPreview.js');

const argAppId = process.argv
  .find((arg) => arg.startsWith('--app-id='))
  ?.split('=')
  .slice(1)
  .join('=');

const rawAppId = argAppId || process.env.DNA_APP_ID || process.env.VITE_FIREBASE_APP_ID || '';

if (!rawAppId) {
  console.error(
    'Missing appId. Pass --app-id="<FIREBASE_APP_ID>" or set DNA_APP_ID in your environment.'
  );
  process.exit(1);
}

const cleanAppId = assertSafeId(rawAppId, 'appId');

if (admin.apps.length === 0) {
  admin.initializeApp();
}

const db = admin.firestore();

try {
  const preview = await syncLeaderboardPreviewForApp(db, cleanAppId);
  console.log(
    JSON.stringify(
      {
        success: true,
        path: `artifacts/${cleanAppId}/public/data/public_leaderboard/preview`,
        totalActive: preview.totalActive,
        verifiedCount: preview.verifiedCount,
        gradYears: preview.gradYears,
        topFiveCount: preview.topFive.length,
        updatedAt: preview.updatedAt,
      },
      null,
      2
    )
  );
} catch (err) {
  console.error('Backfill failed:', err?.message || 'Unknown error');
  process.exit(1);
}
