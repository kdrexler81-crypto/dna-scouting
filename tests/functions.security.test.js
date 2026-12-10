import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { describe, it, expect, vi } from 'vitest';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const {
  PROD_ALLOWED_ORIGINS,
  EMULATOR_ALLOWED_ORIGINS,
  ALLOWED_ORIGINS,
  getAllowedOrigins,
  assertApprovedMessageForRead,
  assertSafeId,
  isCallerAdmin,
  assertAdmin,
  getVerifiedAuthEmail,
  isVerifiedEmailMatch,
  isPlayerOwner,
  resolvePlayerPii,
  safeStringEqual,
  safeCodeEquals,
  sanitizeOptionalString,
  escapeHtml,
  sanitizeEmailSubject,
  assertNotRateLimited,
  recordRateLimitFailure,
  enforceRateLimit,
  isBlockedIp,
  isHostnameAllowed,
  assertSafeExternalUrl,
  safeFetch,
  sanitizeExternalHttpUrl,
  assertAllowedImageProxyUrl,
} = require('../functions/securityHelpers.js');
const functionsExports = require('../functions/index.js');

const PUBLIC_DNS = async () => [{ address: '93.184.216.34', family: 4 }];

const makeStreamResponse = ({ status = 200, headers = {}, chunks = [new Uint8Array([1, 2, 3])] }) => {
  const headerMap = new Map(
    Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v])
  );
  let idx = 0;
  let canceled = false;
  return {
    status,
    ok: status >= 200 && status < 300,
    headers: {
      get: (name) => headerMap.get(name.toLowerCase()) ?? null,
    },
    body: {
      getReader: () => ({
        read: async () => {
          if (canceled || idx >= chunks.length) return { done: true, value: undefined };
          return { done: false, value: chunks[idx++] };
        },
        cancel: async () => {
          canceled = true;
        },
        releaseLock: () => {},
      }),
      cancel: async () => {
        canceled = true;
      },
    },
  };
};

describe('Pass 1 Functions Hardening — Exports & Dead Code Removal', () => {
  it('does NOT export removed dead or scheduled functions (lookupCollegeInfo, calculateDNAScore, scanCollegeUpdates, scanFlagCamps)', () => {
    expect(functionsExports.lookupCollegeInfo).toBeUndefined();
    expect(functionsExports.calculateDNAScore).toBeUndefined();
    expect(functionsExports.scanCollegeUpdates).toBeUndefined();
    expect(functionsExports.scanFlagCamps).toBeUndefined();
  });

  it('continues to export all 12 active v2 functions', () => {
    const expectedActive = [
      'importExternalProfile',
      'linkFamilyAccount',
      'sendMessage',
      'moderateMessage',
      'markMessageRead',
      'triggerCollegeScan',
      'batchFindCollegeDomains',
      'fetchImageAsDataUrl',
      'triggerCampScan',
      'enrichMissingColleges',
      'importSeasonStats',
      'adminDeleteUser',
    ];
    for (const fnName of expectedActive) {
      expect(typeof functionsExports[fnName]).toBe('function');
    }
  });
});

describe('assertSafeId', () => {
  it('accepts valid Firestore document IDs and appIds', () => {
    expect(assertSafeId('demo-dna-app', 'appId')).toBe('demo-dna-app');
    expect(assertSafeId('1:1017762631786:web:1663a6a926887b6173fa13', 'appId')).toBe(
      '1:1017762631786:web:1663a6a926887b6173fa13'
    );
  });

  it('rejects non-strings, empty/whitespace, >128 chars, slashes, backslashes, and dot-dot traversal', () => {
    const invalidInputs = [
      null,
      undefined,
      123,
      '',
      '   ',
      'a'.repeat(129),
      'demo/evil',
      'demo\\evil',
      '../admins',
      'player..1',
    ];
    for (const bad of invalidInputs) {
      expect(() => assertSafeId(bad, 'appId')).toThrow(/Invalid appId/);
    }
  });
});

describe('assertAdmin', () => {
  const makeMockDb = (adminPaths = new Set()) => ({
    doc: (p) => ({
      get: async () => ({ exists: adminPaths.has(p) }),
    }),
  });

  it('throws unauthenticated when request.auth is missing', async () => {
    await expect(assertAdmin({ auth: null }, makeMockDb(), 'demo-dna-app')).rejects.toMatchObject({
      code: 'unauthenticated',
    });
  });

  it('throws invalid-argument on unsafe appId', async () => {
    await expect(
      assertAdmin({ auth: { uid: 'u1', token: { admin: true } } }, makeMockDb(), 'bad/appId')
    ).rejects.toMatchObject({ code: 'invalid-argument' });
  });

  it('rejects unallowlisted user even with @dnaflagfootball.com email', async () => {
    await expect(
      assertAdmin(
        { auth: { uid: 'uid-fake', token: { email: 'fakeadmin@dnaflagfootball.com' } } },
        makeMockDb(),
        'demo-dna-app'
      )
    ).rejects.toMatchObject({ code: 'permission-denied' });
  });

  it('authorizes custom claim admin === true or Firestore admins/{uid} allowlist doc', async () => {
    await expect(
      assertAdmin(
        { auth: { uid: 'uid-claim', token: { admin: true } } },
        makeMockDb(),
        'demo-dna-app'
      )
    ).resolves.toEqual({ uid: 'uid-claim', appId: 'demo-dna-app' });

    const allowlistDb = makeMockDb(new Set(['artifacts/demo-dna-app/public/data/admins/uid-doc']));
    await expect(
      assertAdmin(
        { auth: { uid: 'uid-doc', token: { email: 'coach@example.com' } } },
        allowlistDb,
        'demo-dna-app'
      )
    ).resolves.toEqual({ uid: 'uid-doc', appId: 'demo-dna-app' });
  });
});

describe('isBlockedIp', () => {
  it('blocks loopback, link-local/metadata, RFC1918, CGNAT, unspecified, unique-local IPv6, and IPv4-mapped IPv6', () => {
    const blocked = [
      '127.0.0.1',
      '127.255.255.254',
      '169.254.169.254',
      '10.0.0.1',
      '172.16.0.1',
      '172.31.255.255',
      '192.168.1.1',
      '100.64.0.1',
      '0.0.0.0',
      '::',
      '::1',
      'fe80::1',
      'fc00::1',
      'fd12:3456::1',
      '::ffff:169.254.169.254',
      '::ffff:127.0.0.1',
      '::ffff:10.0.0.1',
      '::ffff:a9fe:a9fe',
      'not-an-ip',
    ];
    for (const ip of blocked) {
      expect(isBlockedIp(ip), `Expected ${ip} to be blocked`).toBe(true);
    }
  });

  it('allows public IPv4 and IPv6 addresses', () => {
    expect(isBlockedIp('93.184.216.34')).toBe(false);
    expect(isBlockedIp('142.250.190.78')).toBe(false);
    expect(isBlockedIp('2606:2800:220:1:248:1893:25c8:1946')).toBe(false);
    expect(isBlockedIp('::ffff:93.184.216.34')).toBe(false);
  });
});

describe('assertSafeExternalUrl', () => {
  const hudlAllowlist = ['.hudl.com', 'firebasestorage.googleapis.com'];

  it('accepts valid allowlisted HTTPS URLs resolving to public IPs', async () => {
    const u1 = await assertSafeExternalUrl(
      'https://www.hudl.com/video/3/12345/abcdef',
      hudlAllowlist,
      PUBLIC_DNS
    );
    expect(u1.hostname).toBe('www.hudl.com');

    const u2 = await assertSafeExternalUrl(
      'https://firebasestorage.googleapis.com/v0/b/dna/o/avatar.jpg',
      hudlAllowlist,
      PUBLIC_DNS
    );
    expect(u2.hostname).toBe('firebasestorage.googleapis.com');
  });

  it('rejects SSRF URL bypasses, non-HTTPS, credentials, and non-443 ports', async () => {
    const maliciousUrls = [
      'http://169.254.169.254/latest/meta-data/?hudl.com',
      'https://evil.com/hudl.com',
      'https://hudl.com.evil.com/video/1',
      'http://localhost:8080/hudl.com',
      'http://www.hudl.com/video/1',
      'https://user:pass@www.hudl.com/video/1',
      'https://www.hudl.com:8443/video/1',
    ];
    for (const badUrl of maliciousUrls) {
      await expect(
        assertSafeExternalUrl(badUrl, hudlAllowlist, PUBLIC_DNS),
        `Expected ${badUrl} to be rejected`
      ).rejects.toMatchObject({ code: 'invalid-argument' });
    }
  });

  it('rejects allowlisted hostnames whose DNS resolves to blocked/private IPs', async () => {
    const blockedDnsIps = [
      '169.254.169.254',
      '127.0.0.1',
      '10.0.0.1',
      '172.16.0.1',
      '192.168.1.1',
      '::1',
      '::ffff:169.254.169.254',
    ];

    for (const ip of blockedDnsIps) {
      const evilLookup = async () => [{ address: ip, family: ip.includes(':') ? 6 : 4 }];
      await expect(
        assertSafeExternalUrl('https://www.hudl.com/video/1', hudlAllowlist, evilLookup),
        `Expected DNS -> ${ip} to be rejected`
      ).rejects.toMatchObject({ code: 'invalid-argument' });
    }
  });
});

describe('safeFetch', () => {
  const imageHosts = ['firebasestorage.googleapis.com'];
  const imageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

  it('rejects redirect-based SSRF to metadata IP or unallowlisted host', async () => {
    for (const location of [
      'http://169.254.169.254/latest/meta-data/',
      'https://evil.com/payload.jpg',
    ]) {
      const fetchMock = vi.fn().mockResolvedValueOnce(
        makeStreamResponse({ status: 302, headers: { location } })
      );

      await expect(
        safeFetch('https://firebasestorage.googleapis.com/v0/b/test/o/a.jpg', {
          allowedHosts: imageHosts,
          maxBytes: 1024 * 1024,
          allowedContentTypes: imageTypes,
          fetchFn: fetchMock,
          lookupFn: PUBLIC_DNS,
        })
      ).rejects.toMatchObject({ code: 'invalid-argument' });

      // Must NOT follow the malicious redirect hop
      expect(fetchMock).toHaveBeenCalledTimes(1);
    }
  });

  it('rejects disallowed MIME types (image/svg+xml and text/html)', async () => {
    for (const badType of ['image/svg+xml', 'text/html; charset=utf-8']) {
      const fetchMock = vi.fn().mockResolvedValueOnce(
        makeStreamResponse({
          status: 200,
          headers: { 'content-type': badType },
          chunks: [new TextEncoder().encode('<svg><script>alert(1)</script></svg>')],
        })
      );

      await expect(
        safeFetch('https://firebasestorage.googleapis.com/v0/b/test/o/a.svg', {
          allowedHosts: imageHosts,
          maxBytes: 1024 * 1024,
          allowedContentTypes: imageTypes,
          fetchFn: fetchMock,
          lookupFn: PUBLIC_DNS,
        })
      ).rejects.toMatchObject({ code: 'invalid-argument' });
    }
  });

  it('aborts and rejects streamed responses exceeding maxBytes (even without Content-Length)', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      makeStreamResponse({
        status: 200,
        headers: { 'content-type': 'image/jpeg' },
        chunks: [new Uint8Array(600), new Uint8Array(600)], // 1200 > 1000
      })
    );

    await expect(
      safeFetch('https://firebasestorage.googleapis.com/v0/b/test/o/big.jpg', {
        allowedHosts: imageHosts,
        maxBytes: 1000,
        allowedContentTypes: imageTypes,
        fetchFn: fetchMock,
        lookupFn: PUBLIC_DNS,
      })
    ).rejects.toMatchObject({ code: 'invalid-argument' });
  });

  it('returns buffered bytes for valid allowlisted HTTPS image within maxBytes', async () => {
    const payload = new Uint8Array([0xff, 0xd8, 0xff, 0xe0]);
    const fetchMock = vi.fn().mockResolvedValueOnce(
      makeStreamResponse({
        status: 200,
        headers: { 'content-type': 'image/jpeg; charset=binary' },
        chunks: [payload],
      })
    );

    const result = await safeFetch('https://firebasestorage.googleapis.com/v0/b/test/o/ok.jpg', {
      allowedHosts: imageHosts,
      maxBytes: 1000,
      allowedContentTypes: imageTypes,
      fetchFn: fetchMock,
      lookupFn: PUBLIC_DNS,
    });

    expect(result.contentType).toBe('image/jpeg');
    expect(result.buffer.equals(Buffer.from(payload))).toBe(true);
  });

  it('isHostnameAllowed returns false safely when allowedHosts is null or not an array', () => {
    expect(isHostnameAllowed('www.hudl.com', null)).toBe(false);
    expect(isHostnameAllowed('www.hudl.com', undefined)).toBe(false);
    expect(isHostnameAllowed('www.hudl.com', '.hudl.com')).toBe(false);
  });

  it('rejects non-HTML content types when allowedContentTypes is restricted to HTML', async () => {
    for (const nonHtmlType of ['application/json', 'application/pdf', 'image/png', 'text/plain']) {
      const fetchMock = vi.fn().mockResolvedValueOnce(
        makeStreamResponse({
          status: 200,
          headers: { 'content-type': nonHtmlType },
          chunks: [new TextEncoder().encode('non-html payload')],
        })
      );

      await expect(
        safeFetch('https://www.hudl.com/profile/12345', {
          allowedHosts: ['.hudl.com'],
          maxBytes: 2 * 1024 * 1024,
          allowedContentTypes: ['text/html', 'application/xhtml+xml'],
          fetchFn: fetchMock,
          lookupFn: PUBLIC_DNS,
        })
      ).rejects.toMatchObject({ code: 'invalid-argument' });
    }
  });
});

describe('Pass 2 Security Helpers', () => {
  it('getVerifiedAuthEmail returns lowercase email only when email_verified === true', () => {
    expect(getVerifiedAuthEmail({ auth: null })).toBeNull();
    expect(
      getVerifiedAuthEmail({
        auth: { uid: 'u1', token: { email: 'Player@Test.com', email_verified: false } },
      })
    ).toBeNull();
    expect(
      getVerifiedAuthEmail({
        auth: { uid: 'u1', token: { email: '  Player@Test.com  ', email_verified: true } },
      })
    ).toBe('player@test.com');
  });

  it('isPlayerOwner matches UID or verified email and rejects unverified emails', () => {
    const player = {
      athleteUid: 'uid-ath',
      athleteEmail: 'ath@test.com',
      guardianUid: 'uid-par',
      guardianEmail: 'par@test.com',
    };

    expect(
      isPlayerOwner({ auth: { uid: 'uid-ath', token: { email_verified: false } } }, player)
    ).toEqual({ isAthlete: true, isParent: false, isOwner: true });

    expect(
      isPlayerOwner(
        { auth: { uid: 'uid-other', token: { email: 'par@test.com', email_verified: false } } },
        player
      )
    ).toEqual({ isAthlete: false, isParent: false, isOwner: false });

    expect(
      isPlayerOwner(
        { auth: { uid: 'uid-other', token: { email: 'PAR@TEST.COM', email_verified: true } } },
        player
      )
    ).toEqual({ isAthlete: false, isParent: true, isOwner: true });
  });

  it('safeStringEqual compares strings safely and rejects mismatches/non-strings', () => {
    expect(safeStringEqual('A1B2C3', 'A1B2C3')).toBe(true);
    expect(safeStringEqual('A1B2C3', 'A1B2C4')).toBe(false);
    expect(safeStringEqual('A1B2C3', 'A1B2')).toBe(false);
    expect(safeStringEqual('A1B2C3', null)).toBe(false);
    expect(safeStringEqual(123456, '123456')).toBe(false);
  });

  it('sanitizeOptionalString trims valid strings and rejects non-strings or oversized values', () => {
    expect(sanitizeOptionalString(undefined, 'phone', 40)).toBe('');
    expect(sanitizeOptionalString(null, 'phone', 40)).toBe('');
    expect(sanitizeOptionalString('  555-1234  ', 'phone', 40)).toBe('555-1234');
    expect(() => sanitizeOptionalString(12345, 'phone', 40)).toThrow(/Invalid phone/);
    expect(() => sanitizeOptionalString('x'.repeat(41), 'phone', 40)).toThrow(/Invalid phone/);
  });

  it('escapeHtml neutralizes HTML tags, event handlers, quotes, ampersands, and null/undefined', () => {
    expect(escapeHtml('<script>alert(1)</script>')).toBe('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(escapeHtml('<img src=x onerror=alert(1)>')).toBe(
      '&lt;img src=x onerror=alert(1)&gt;'
    );
    expect(escapeHtml('<script>alert("x")</script> & \'y\'')).toBe(
      '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; &#39;y&#39;'
    );
    expect(escapeHtml(null)).toBe('');
    expect(escapeHtml(undefined)).toBe('');
  });

  it('sanitizeEmailSubject strips CR/LF header injection chars and caps length at 200', () => {
    expect(sanitizeEmailSubject('Hello\r\nBcc: evil@attacker.com\nX-Test: 1')).toBe(
      'HelloBcc: evil@attacker.comX-Test: 1'
    );
    expect(sanitizeEmailSubject('A'.repeat(250))).toHaveLength(200);
    expect(sanitizeEmailSubject(null)).toBe('');
    expect(sanitizeEmailSubject(undefined)).toBe('');
  });

  it('isVerifiedEmailMatch requires email_verified === true and case-insensitive match', () => {
    expect(
      isVerifiedEmailMatch(
        { auth: { uid: 'u1', token: { email: 'parent@test.com', email_verified: false } } },
        'parent@test.com'
      )
    ).toBe(false);
    expect(
      isVerifiedEmailMatch(
        { auth: { uid: 'u1', token: { email: 'parent@test.com' } } },
        'parent@test.com'
      )
    ).toBe(false);
    expect(
      isVerifiedEmailMatch(
        { auth: { uid: 'u1', token: { email: '  Parent@Test.com ', email_verified: true } } },
        'parent@test.com'
      )
    ).toBe(true);
    expect(
      isVerifiedEmailMatch(
        { auth: { uid: 'u1', token: { email: 'parent@test.com', email_verified: true } } },
        'other@test.com'
      )
    ).toBe(false);
    expect(
      isVerifiedEmailMatch(
        { auth: { uid: 'u1', token: { email: 'parent@test.com', email_verified: true } } },
        ''
      )
    ).toBe(false);
    expect(isVerifiedEmailMatch({ auth: null }, 'parent@test.com')).toBe(false);
  });

  it('safeCodeEquals trims and compares valid codes in constant time while rejecting mismatches/empty/different sizes', () => {
    expect(safeCodeEquals('DNA123', 'DNA123')).toBe(true);
    expect(safeCodeEquals('  DNA123  ', 'DNA123')).toBe(true);
    expect(safeCodeEquals('DNA123', 'DNA124')).toBe(false);
    expect(safeCodeEquals('DNA123', 'DNA12')).toBe(false);
    expect(safeCodeEquals('', '')).toBe(false);
    expect(safeCodeEquals('   ', '   ')).toBe(false);
    expect(safeCodeEquals(null, 'DNA123')).toBe(false);
    expect(safeCodeEquals('DNA123', undefined)).toBe(false);
  });

  it('assertNotRateLimited & recordRateLimitFailure enforce 5 failed attempts per 15-minute window and prune expired entries', async () => {
    const store = new Map();
    const mockDb = {
      doc: (path) => ({
        path,
        get: async () => ({
          exists: store.has(path),
          data: () => store.get(path),
        }),
      }),
      runTransaction: async (fn) => {
        const tx = {
          get: async (ref) => ({
            exists: store.has(ref.path),
            data: () => store.get(ref.path),
          }),
          set: (ref, val) => {
            store.set(ref.path, val);
          },
        };
        return fn(tx);
      },
    };

    const windowMs = 15 * 60 * 1000;
    const baseTime = 1_700_000_000_000;

    // 5 failures within window -> 6th check throws resource-exhausted
    for (let i = 0; i < 5; i++) {
      await expect(
        assertNotRateLimited(mockDb, 'linkFamily_u1', {
          maxAttempts: 5,
          windowMs,
          now: baseTime + i * 1000,
        })
      ).resolves.toBeUndefined();
      await recordRateLimitFailure(mockDb, 'linkFamily_u1', {
        windowMs,
        now: baseTime + i * 1000,
        uid: 'u1',
      });
    }

    await expect(
      assertNotRateLimited(mockDb, 'linkFamily_u1', {
        maxAttempts: 5,
        windowMs,
        now: baseTime + 10_000,
      })
    ).rejects.toMatchObject({ code: 'resource-exhausted' });

    // After 15 minutes pass, window resets cleanly
    await expect(
      assertNotRateLimited(mockDb, 'linkFamily_u1', {
        maxAttempts: 5,
        windowMs,
        now: baseTime + windowMs + 10_000,
      })
    ).resolves.toBeUndefined();
  });

  it('isCallerAdmin returns true only for admin claim or admins/{uid} doc', async () => {
    const mockDb = {
      doc: (p) => ({
        get: async () => ({ exists: p === 'artifacts/demo-dna-app/public/data/admins/uid-admin' }),
      }),
    };
    expect(
      await isCallerAdmin(
        { auth: { uid: 'uid-fake', token: { email: 'fake@dnaflagfootball.com' } } },
        mockDb,
        'demo-dna-app'
      )
    ).toBe(false);
    expect(
      await isCallerAdmin({ auth: { uid: 'uid-admin', token: {} } }, mockDb, 'demo-dna-app')
    ).toBe(true);
    expect(
      await isCallerAdmin({ auth: { uid: 'uid-claim', token: { admin: true } } }, mockDb, 'demo-dna-app')
    ).toBe(true);
  });

  it('enforceRateLimit prunes expired timestamps, enforces maxRequests, and rejects unsafe IDs', async () => {
    const store = new Map();
    const mockDb = {
      doc: (path) => ({ path }),
      runTransaction: async (fn) => {
        const tx = {
          get: async (ref) => ({
            exists: store.has(ref.path),
            data: () => store.get(ref.path),
          }),
          set: (ref, val) => {
            store.set(ref.path, val);
          },
        };
        return fn(tx);
      },
    };

    const baseTime = 1_700_000_000_000;
    // Pre-populate 1 expired timestamp + 1 recent timestamp
    store.set('_rateLimits/sendMessage_u1', {
      timestamps: [baseTime - 70 * 60 * 1000, baseTime - 5 * 60 * 1000],
    });

    // Limit 2: expired entry pruned, so 2nd active call succeeds
    await expect(
      enforceRateLimit(mockDb, 'sendMessage_u1', {
        maxRequests: 2,
        windowMs: 60 * 60 * 1000,
        now: baseTime,
        uid: 'u1',
      })
    ).resolves.toBeUndefined();

    // 3rd call within window MUST throw resource-exhausted
    await expect(
      enforceRateLimit(mockDb, 'sendMessage_u1', {
        maxRequests: 2,
        windowMs: 60 * 60 * 1000,
        now: baseTime + 1000,
        uid: 'u1',
      })
    ).rejects.toMatchObject({ code: 'resource-exhausted' });

    // Unsafe docId rejected
    await expect(
      enforceRateLimit(mockDb, '../escape', { maxRequests: 5, now: baseTime })
    ).rejects.toMatchObject({ code: 'invalid-argument' });
  });

  it('resolvePlayerPii prefers private playerPii and only falls back to public player doc when playerPii is missing', () => {
    expect(
      resolvePlayerPii(
        {
          athleteUid: 'uid-ath',
          guardianUid: 'uid-par',
          accessCode: 'LEGACY',
          athleteEmail: 'old@test.com',
          guardianEmail: 'oldpar@test.com',
        },
        {
          accessCode: '  PRIV99  ',
          athleteEmail: 'priv.ath@test.com',
          guardianEmail: 'priv.par@test.com',
          guardianName: 'Pat Private',
        }
      )
    ).toEqual({
      accessCode: 'PRIV99',
      athleteEmail: 'priv.ath@test.com',
      guardianEmail: 'priv.par@test.com',
      guardianName: 'Pat Private',
      athleteUid: 'uid-ath',
      guardianUid: 'uid-par',
    });

    expect(
      resolvePlayerPii(
        { accessCode: 'LEGACY', guardianEmail: 'legacy@test.com' },
        { guardianEmail: 'priv@test.com' }
      )
    ).toMatchObject({
      accessCode: '',
      guardianEmail: 'priv@test.com',
    });

    expect(
      resolvePlayerPii(
        {
          accessCode: 'ROLL01',
          athleteEmail: 'roll.ath@test.com',
          guardianEmail: 'roll.par@test.com',
          guardianName: 'Rollout Parent',
          athleteUid: 'uid-r1',
        },
        null
      )
    ).toEqual({
      accessCode: 'ROLL01',
      athleteEmail: 'roll.ath@test.com',
      guardianEmail: 'roll.par@test.com',
      guardianName: 'Rollout Parent',
      athleteUid: 'uid-r1',
      guardianUid: null,
    });
  });
});

describe('Pass 4 Cloud Functions Security Helpers', () => {
  it('assertAllowedImageProxyUrl restricts proxy URLs strictly to dna-ranking-app storage buckets', () => {
    expect(
      assertAllowedImageProxyUrl(
        'https://firebasestorage.googleapis.com/v0/b/dna-ranking-app.appspot.com/o/avatars%2Fplayer.jpg?alt=media'
      ).hostname
    ).toBe('firebasestorage.googleapis.com');

    expect(
      assertAllowedImageProxyUrl(
        'https://firebasestorage.googleapis.com/v0/b/dna-ranking-app.firebasestorage.app/o/avatars%2Fplayer.jpg?alt=media'
      ).hostname
    ).toBe('firebasestorage.googleapis.com');

    expect(
      assertAllowedImageProxyUrl('https://storage.googleapis.com/dna-ranking-app/avatars/player.jpg')
        .hostname
    ).toBe('storage.googleapis.com');

    const rejected = [
      'https://storage.googleapis.com/other-bucket/img.png',
      'https://firebasestorage.googleapis.com/v0/b/other-bucket/o/img.png',
      'https://evil.com/dna-ranking-app/img.png',
      'http://storage.googleapis.com/dna-ranking-app/img.png',
      'javascript:alert(1)',
    ];
    for (const bad of rejected) {
      expect(() => assertAllowedImageProxyUrl(bad), `Expected ${bad} to be rejected`).toThrow();
    }
  });

  it('sanitizeExternalHttpUrl allows http/https links and discards non-HTTP(S) links', () => {
    expect(sanitizeExternalHttpUrl('https://news.google.com/articles/123')).toBe(
      'https://news.google.com/articles/123'
    );
    expect(sanitizeExternalHttpUrl('http://example.com/camp')).toBe('http://example.com/camp');
    expect(sanitizeExternalHttpUrl('javascript:alert(1)')).toBe('');
    expect(sanitizeExternalHttpUrl('data:text/html,<script>alert(1)</script>')).toBe('');
    expect(sanitizeExternalHttpUrl('vbscript:msgbox(1)')).toBe('');
    expect(sanitizeExternalHttpUrl('not-a-url')).toBe('');
    expect(sanitizeExternalHttpUrl(null)).toBe('');
  });
});

describe('Pass 4.1 Pre-Deploy Hardening — markMessageRead Approval Gate & Explicit CORS Allowlist', () => {
  it('assertApprovedMessageForRead allows approved messages and rejects pending, rejected, draft, or missing status', () => {
    expect(() => assertApprovedMessageForRead({ status: 'approved' })).not.toThrow();

    for (const invalidMsg of [
      { status: 'pending' },
      { status: 'rejected' },
      { status: 'draft' },
      { status: '' },
      {},
      null,
      undefined,
    ]) {
      expect(
        () => assertApprovedMessageForRead(invalidMsg),
        `Expected ${JSON.stringify(invalidMsg)} to be rejected`
      ).toThrow(/Only approved messages can be marked as read/);
    }
  });

  it('getAllowedOrigins enforces strict production origins and gates localhost origins to emulator mode only', () => {
    const prodOrigins = getAllowedOrigins({ isEmulator: false });
    expect(prodOrigins).toEqual(PROD_ALLOWED_ORIGINS);
    expect(prodOrigins).toContain('https://www.dnaflagratings.com');
    expect(prodOrigins).toContain('https://dnaflagratings.com');
    expect(prodOrigins).not.toContain('http://localhost:5173');
    expect(prodOrigins).not.toContain('https://evil.example.com');

    const emulatorOrigins = getAllowedOrigins({ isEmulator: true });
    for (const origin of [...PROD_ALLOWED_ORIGINS, ...EMULATOR_ALLOWED_ORIGINS]) {
      expect(emulatorOrigins).toContain(origin);
    }
    expect(emulatorOrigins).not.toContain('https://evil.example.com');
    expect(Array.isArray(ALLOWED_ORIGINS)).toBe(true);
  });

  it('functions/index.js contains zero wildcard cors: true options and configures explicit allowlists on callables', () => {
    const functionsSource = readFileSync(
      path.resolve(__dirname, '../functions/index.js'),
      'utf8'
    );
    expect(functionsSource).not.toMatch(/cors\s*:\s*true\b/);

    const activeCallables = [
      'importExternalProfile',
      'linkFamilyAccount',
      'sendMessage',
      'moderateMessage',
      'markMessageRead',
      'triggerCollegeScan',
      'batchFindCollegeDomains',
      'fetchImageAsDataUrl',
      'triggerCampScan',
      'enrichMissingColleges',
      'importSeasonStats',
      'adminDeleteUser',
    ];
    for (const fnName of activeCallables) {
      const corsOpt = functionsExports[fnName]?.__endpoint?.callableTrigger
        ? functionsExports[fnName]?.__endpoint?.cors
        : functionsExports[fnName]?.__endpoint?.cors;
      expect(corsOpt, `Expected ${fnName} not to use wildcard cors: true`).not.toBe(true);
    }
  });
});
