#!/usr/bin/env node
// scripts/migratePlayerPii.mjs
// Idempotent migration script to move minor PII & access codes from:
//   artifacts/{appId}/public/data/players/{playerId}
// into:
//   artifacts/{appId}/private/data/playerPii/{playerId}
//
// Dry-run by default. Never prints raw emails, phones, addresses, or access codes.

import { createRequire } from 'node:module';

const requireFromFunctions = createRequire(new URL('../functions/package.json', import.meta.url));
const { initializeApp, getApps } = requireFromFunctions('firebase-admin/app');
const { getFirestore, FieldValue } = requireFromFunctions('firebase-admin/firestore');

const PII_KEYS = [
  'accessCode',
  'athleteEmail',
  'guardianEmail',
  'parentEmail',
  'email',
  'athletePhone',
  'guardianPhone',
  'parentPhone',
  'guardianName',
  'familyAddress',
];

const MAX_BATCH_OPS = 400;

function parseArgs(argv) {
  const args = {
    appId: '',
    emulator: false,
    apply: false,
    verify: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === '--emulator') {
      args.emulator = true;
    } else if (token === '--apply') {
      args.apply = true;
    } else if (token === '--verify') {
      args.verify = true;
    } else if (token === '--help' || token === '-h') {
      args.help = true;
    } else if (token === '--app-id') {
      args.appId = String(argv[++i] || '').trim();
    } else if (token.startsWith('--app-id=')) {
      args.appId = token.slice('--app-id='.length).trim();
    } else {
      throw new Error(`Unknown CLI flag: ${token}`);
    }
  }

  if (!args.appId && args.emulator) {
    args.appId = 'demo-dna-app';
  }

  return args;
}

function validateAppId(appId) {
  if (!appId || typeof appId !== 'string') {
    throw new Error('--app-id <appId> is required (defaults to "demo-dna-app" only when --emulator is set).');
  }
  if (appId.length > 128 || appId.includes('/') || appId.includes('\\') || appId.includes('..')) {
    throw new Error(`Invalid --app-id value: "${appId}"`);
  }
}

function hasNonEmptyValue(val) {
  if (val === undefined || val === null) return false;
  if (typeof val === 'string') return val.trim().length > 0;
  if (typeof val === 'object') return Object.keys(val).length > 0;
  return true;
}

function findPresentPiiKeys(docData = {}) {
  return PII_KEYS.filter((k) => Object.prototype.hasOwnProperty.call(docData, k));
}

function initAdminFirestore(emulator) {
  if (emulator) {
    process.env.FIRESTORE_EMULATOR_HOST = process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080';
    if (getApps().length === 0) {
      initializeApp({ projectId: 'demo-dna-test' });
    }
  } else if (getApps().length === 0) {
    initializeApp();
  }
  return getFirestore();
}

async function runVerify(db, appId) {
  const playersCol = db.collection(`artifacts/${appId}/public/data/players`);
  const piiCol = db.collection(`artifacts/${appId}/private/data/playerPii`);

  const [playersSnap, piiSnap] = await Promise.all([playersCol.get(), piiCol.get()]);
  const piiIds = new Set(piiSnap.docs.map((d) => d.id));

  const docsWithPublicPii = [];
  const docsMissingPiiDoc = [];

  for (const docSnap of playersSnap.docs) {
    const data = docSnap.data() || {};
    const leakedKeys = findPresentPiiKeys(data);
    if (leakedKeys.length > 0) {
      docsWithPublicPii.push({ id: docSnap.id, keys: leakedKeys });
    }
    if (!piiIds.has(docSnap.id)) {
      docsMissingPiiDoc.push(docSnap.id);
    }
  }

  console.log(
    JSON.stringify(
      {
        mode: 'verify',
        appId,
        totalPlayers: playersSnap.size,
        totalPlayerPiiDocs: piiSnap.size,
        publicDocsWithPiiCount: docsWithPublicPii.length,
        samplePublicDocsWithPii: docsWithPublicPii.slice(0, 10),
        missingPlayerPiiCount: docsMissingPiiDoc.length,
        sampleMissingPlayerPiiIds: docsMissingPiiDoc.slice(0, 10),
        passed: docsWithPublicPii.length === 0 && docsMissingPiiDoc.length === 0,
      },
      null,
      2
    )
  );

  if (docsWithPublicPii.length > 0 || docsMissingPiiDoc.length > 0) {
    process.exitCode = 1;
  }
}

async function runMigrate(db, appId, apply) {
  const playersCol = db.collection(`artifacts/${appId}/public/data/players`);
  const piiCol = db.collection(`artifacts/${appId}/private/data/playerPii`);

  const [playersSnap, piiSnap] = await Promise.all([playersCol.get(), piiCol.get()]);
  const existingPiiMap = new Map(piiSnap.docs.map((d) => [d.id, d.data() || {}]));

  const toMigrate = [];
  const toBackfillEmptyPiiDoc = [];
  let alreadyCleanCount = 0;

  for (const docSnap of playersSnap.docs) {
    const data = docSnap.data() || {};
    const presentPiiKeys = findPresentPiiKeys(data);
    const hasPiiDoc = existingPiiMap.has(docSnap.id);

    if (presentPiiKeys.length > 0) {
      toMigrate.push({ docSnap, data, presentPiiKeys });
    } else if (!hasPiiDoc) {
      toBackfillEmptyPiiDoc.push({ docSnap, data });
    } else {
      alreadyCleanCount++;
    }
  }

  if (!apply) {
    console.log(
      JSON.stringify(
        {
          mode: 'dry-run',
          appId,
          totalPlayers: playersSnap.size,
          playersNeedingPiiMigration: toMigrate.length,
          playersMissingPiiMirrorDoc: toBackfillEmptyPiiDoc.length,
          alreadyCleanPlayers: alreadyCleanCount,
          sampleDocIdsToMigrate: toMigrate.slice(0, 10).map((x) => ({
            id: x.docSnap.id,
            piiKeysDetected: x.presentPiiKeys,
          })),
          sampleDocIdsMissingPiiDoc: toBackfillEmptyPiiDoc.slice(0, 10).map((x) => x.docSnap.id),
          note: 'Read-only dry run complete. Re-run with --apply to migrate.',
        },
        null,
        2
      )
    );
    return;
  }

  let batch = db.batch();
  let opsInBatch = 0;
  let batchesCommitted = 0;
  let migratedCount = 0;
  let mirroredCount = 0;
  const now = Date.now();

  const flushBatch = async () => {
    if (opsInBatch === 0) return;
    await batch.commit();
    batchesCommitted++;
    batch = db.batch();
    opsInBatch = 0;
  };

  for (const { docSnap, data, presentPiiKeys } of toMigrate) {
    if (opsInBatch + 2 > MAX_BATCH_OPS) {
      await flushBatch();
    }

    const piiPayload = { migratedAt: now, updatedAt: now };
    const publicDeletes = {};

    for (const key of presentPiiKeys) {
      const val = data[key];
      if (hasNonEmptyValue(val)) {
        piiPayload[key] = typeof val === 'string' ? val.trim() : val;
      }
      publicDeletes[key] = FieldValue.delete();
    }

    // Mirror non-PII UID ownership links into playerPii
    if (typeof data.athleteUid === 'string' && data.athleteUid.trim()) {
      piiPayload.athleteUid = data.athleteUid.trim();
    }
    if (typeof data.guardianUid === 'string' && data.guardianUid.trim()) {
      piiPayload.guardianUid = data.guardianUid.trim();
    }

    // Preserve non-PII boolean indicator when guardianEmail existed
    const hasGuardian =
      hasNonEmptyValue(data.guardianEmail) || hasNonEmptyValue(data.parentEmail);
    if (hasGuardian) {
      publicDeletes.hasGuardianEmail = true;
    }

    const piiRef = piiCol.doc(docSnap.id);
    batch.set(piiRef, piiPayload, { merge: true });
    batch.update(docSnap.ref, publicDeletes);
    opsInBatch += 2;
    migratedCount++;
  }

  // Idempotent mirror creation for clean players that don't yet have a playerPii doc
  // (never overwrites existing playerPii docs with empty values)
  for (const { docSnap, data } of toBackfillEmptyPiiDoc) {
    if (opsInBatch + 1 > MAX_BATCH_OPS) {
      await flushBatch();
    }
    const piiMirror = { migratedAt: now, updatedAt: now };
    if (typeof data.athleteUid === 'string' && data.athleteUid.trim()) {
      piiMirror.athleteUid = data.athleteUid.trim();
    }
    if (typeof data.guardianUid === 'string' && data.guardianUid.trim()) {
      piiMirror.guardianUid = data.guardianUid.trim();
    }
    batch.set(piiCol.doc(docSnap.id), piiMirror, { merge: true });
    opsInBatch += 1;
    mirroredCount++;
  }

  await flushBatch();

  console.log(
    JSON.stringify(
      {
        mode: 'apply',
        appId,
        totalPlayers: playersSnap.size,
        migratedPlayers: migratedCount,
        mirroredCleanPlayers: mirroredCount,
        skippedAlreadyClean: alreadyCleanCount,
        batchesCommitted,
      },
      null,
      2
    )
  );
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log(
      'Usage: node scripts/migratePlayerPii.mjs --app-id <appId> [--emulator] [--apply | --verify]'
    );
    return;
  }

  validateAppId(args.appId);
  const db = initAdminFirestore(args.emulator);

  if (args.verify) {
    await runVerify(db, args.appId);
  } else {
    await runMigrate(db, args.appId, args.apply);
  }
}

main().catch((err) => {
  console.error('Migration error:', err?.message || err);
  process.exit(1);
});
