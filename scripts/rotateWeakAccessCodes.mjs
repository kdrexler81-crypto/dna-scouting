#!/usr/bin/env node
// scripts/rotateWeakAccessCodes.mjs
// One-time admin script to detect and rotate weak, missing, short (<8 chars),
// or legacy deterministic access codes in:
//   artifacts/{appId}/private/data/playerPii/{playerId}
//
// Dry-run by default. Never prints raw access codes unless --print-rotated is passed.

import crypto from 'node:crypto';
import { createRequire } from 'node:module';

const requireFromFunctions = createRequire(new URL('../functions/package.json', import.meta.url));
const { initializeApp, getApps } = requireFromFunctions('firebase-admin/app');
const { getFirestore } = requireFromFunctions('firebase-admin/firestore');

const ACCESS_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const ACCESS_CODE_LENGTH = 10;
const MIN_STRONG_CODE_LENGTH = 8;
const MAX_BATCH_OPS = 400;

// Legacy deterministic hash check — kept strictly in this admin-only rotation script, never in src/
function computeLegacyDeterministicCode(playerId = '') {
  let hash = 0;
  const str = String(playerId) + '_DNA_SALT';
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return hash.toString(36).toUpperCase().padStart(6, '0').slice(0, 6);
}

function generateStrongAccessCode() {
  const bytes = crypto.randomBytes(ACCESS_CODE_LENGTH);
  let code = '';
  for (let i = 0; i < ACCESS_CODE_LENGTH; i++) {
    code += ACCESS_CODE_ALPHABET[bytes[i] % ACCESS_CODE_ALPHABET.length];
  }
  return code;
}

function classifyAccessCode(playerId, rawCode) {
  if (typeof rawCode !== 'string' || !rawCode.trim()) {
    return 'missing';
  }
  const trimmed = rawCode.trim().toUpperCase();
  if (trimmed === computeLegacyDeterministicCode(playerId)) {
    return 'legacy-deterministic';
  }
  if (trimmed.length < MIN_STRONG_CODE_LENGTH) {
    return 'short';
  }
  return 'strong';
}

function parseArgs(argv) {
  const args = {
    appId: '',
    emulator: false,
    apply: false,
    printRotated: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === '--emulator') {
      args.emulator = true;
    } else if (token === '--apply') {
      args.apply = true;
    } else if (token === '--print-rotated') {
      args.printRotated = true;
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

async function runRotation(db, appId, { apply, printRotated }) {
  const piiCol = db.collection(`artifacts/${appId}/private/data/playerPii`);
  const snap = await piiCol.get();

  const candidates = [];
  const reasonCounts = {
    missing: 0,
    'legacy-deterministic': 0,
    short: 0,
  };
  let strongCount = 0;

  for (const docSnap of snap.docs) {
    const data = docSnap.data() || {};
    const reason = classifyAccessCode(docSnap.id, data.accessCode);
    if (reason === 'strong') {
      strongCount++;
    } else {
      reasonCounts[reason]++;
      candidates.push({ docSnap, reason });
    }
  }

  if (!apply) {
    console.log(
      JSON.stringify(
        {
          mode: 'dry-run',
          appId,
          totalPlayerPiiDocs: snap.size,
          alreadyStrongCount: strongCount,
          needsRotationCount: candidates.length,
          reasonBreakdown: reasonCounts,
          samplePlayerIdsToRotate: candidates.slice(0, 10).map((c) => ({
            playerId: c.docSnap.id,
            reason: c.reason,
          })),
          note: 'Read-only dry run complete. Re-run with --apply to rotate weak access codes.',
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
  const now = Date.now();
  const rotatedRecords = [];

  const flushBatch = async () => {
    if (opsInBatch === 0) return;
    await batch.commit();
    batchesCommitted++;
    batch = db.batch();
    opsInBatch = 0;
  };

  for (const { docSnap, reason } of candidates) {
    if (opsInBatch + 1 > MAX_BATCH_OPS) {
      await flushBatch();
    }
    const newCode = generateStrongAccessCode();
    batch.set(
      docSnap.ref,
      {
        accessCode: newCode,
        updatedAt: now,
      },
      { merge: true }
    );
    opsInBatch++;
    if (printRotated) {
      rotatedRecords.push({ playerId: docSnap.id, reason, accessCode: newCode });
    }
  }

  await flushBatch();

  const summary = {
    mode: 'apply',
    appId,
    totalPlayerPiiDocs: snap.size,
    alreadyStrongCount: strongCount,
    rotatedCount: candidates.length,
    reasonBreakdown: reasonCounts,
    batchesCommitted,
  };

  if (printRotated) {
    summary.rotated = rotatedRecords;
  }

  console.log(JSON.stringify(summary, null, 2));
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log(
      'Usage: node scripts/rotateWeakAccessCodes.mjs --app-id <appId> [--emulator] [--apply] [--print-rotated]'
    );
    return;
  }

  validateAppId(args.appId);
  const db = initAdminFirestore(args.emulator);
  await runRotation(db, args.appId, {
    apply: args.apply,
    printRotated: args.printRotated,
  });
}

main().catch((err) => {
  console.error('Rotation script error:', err?.message || err);
  process.exit(1);
});
