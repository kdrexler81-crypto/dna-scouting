// functions/securityHelpers.js
const crypto = require("node:crypto");
const dns = require("node:dns");
const net = require("node:net");
const { HttpsError } = require("firebase-functions/v2/https");

const MAX_ID_LENGTH = 128;
const MAX_URL_LENGTH = 2048;

const PROD_ALLOWED_ORIGINS = [
  "https://www.rushlineratings.com",
  "https://rushlineratings.com",
  "https://www.dnaflagratings.com",
  "https://dnaflagratings.com",
];

const EMULATOR_ALLOWED_ORIGINS = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:4173",
  "http://127.0.0.1:4173",
  "http://localhost:4174",
  "http://127.0.0.1:4174",
];

/**
 * Return the explicit CORS origin allowlist for Cloud Functions.
 * Production permits RushLine Ratings and legacy dnaflagratings.com origins
 * during cutover; localhost/127.0.0.1 dev/preview/emulator origins are added
 * strictly when running in emulator mode.
 */
function getAllowedOrigins({ isEmulator = process.env.FUNCTIONS_EMULATOR === "true" } = {}) {
  return isEmulator
    ? [...PROD_ALLOWED_ORIGINS, ...EMULATOR_ALLOWED_ORIGINS]
    : [...PROD_ALLOWED_ORIGINS];
}

const ALLOWED_ORIGINS = getAllowedOrigins();

/**
 * Require a message to have been moderated and approved before updating read status.
 */
function assertApprovedMessageForRead(msgData) {
  if (!msgData || msgData.status !== "approved") {
    throw new HttpsError(
      "permission-denied",
      "Only approved messages can be marked as read."
    );
  }
}

/**
 * Validate a Firestore document ID or appId to prevent path traversal.
 */
function assertSafeId(value, fieldName = "id") {
  if (typeof value !== "string") {
    throw new HttpsError("invalid-argument", `Invalid ${fieldName}: must be a string.`);
  }
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > MAX_ID_LENGTH) {
    throw new HttpsError(
      "invalid-argument",
      `Invalid ${fieldName}: must be 1-${MAX_ID_LENGTH} characters.`
    );
  }
  if (trimmed.includes("/") || trimmed.includes("\\") || trimmed.includes("..")) {
    throw new HttpsError(
      "invalid-argument",
      `Invalid ${fieldName}: contains disallowed path characters.`
    );
  }
  return trimmed;
}

/**
 * Return true iff the authenticated caller has admin custom claim (admin === true)
 * OR exists in artifacts/${cleanAppId}/public/data/admins/${uid}.
 * Never uses email-domain regex shortcuts.
 */
async function isCallerAdmin(request, db, cleanAppId) {
  if (!request || !request.auth) return false;
  if (request.auth.token?.admin === true) return true;
  const adminSnap = await db
    .doc(`artifacts/${cleanAppId}/public/data/admins/${request.auth.uid}`)
    .get();
  return adminSnap.exists;
}

/**
 * Strictly authorize Admin callers via custom claim (admin === true)
 * OR membership in artifacts/${appId}/public/data/admins/${uid}.
 * Never uses email-domain regex shortcuts.
 */
async function assertAdmin(request, db, appId) {
  if (!request || !request.auth) {
    throw new HttpsError("unauthenticated", "Authentication required.");
  }

  const cleanAppId = assertSafeId(appId, "appId");
  const callerUid = request.auth.uid;
  const isAdmin = await isCallerAdmin(request, db, cleanAppId);

  if (!isAdmin) {
    throw new HttpsError("permission-denied", "Admin access required.");
  }

  return { uid: callerUid, appId: cleanAppId };
}

/**
 * Return the caller's normalized lowercase email ONLY if email_verified === true.
 */
function getVerifiedAuthEmail(request) {
  if (
    !request ||
    !request.auth ||
    request.auth.token?.email_verified !== true ||
    typeof request.auth.token?.email !== "string"
  ) {
    return null;
  }
  const normalized = request.auth.token.email.trim().toLowerCase();
  return normalized || null;
}

/**
 * Return true ONLY when request.auth.token.email_verified === true,
 * both the auth email and expectedEmail are non-empty strings,
 * and their trimmed lowercase values match exactly.
 */
function isVerifiedEmailMatch(request, expectedEmail) {
  const verifiedEmail = getVerifiedAuthEmail(request);
  if (!verifiedEmail || typeof expectedEmail !== "string") {
    return false;
  }
  const normalizedExpected = expectedEmail.trim().toLowerCase();
  return normalizedExpected !== "" && verifiedEmail === normalizedExpected;
}

/**
 * Determine whether the caller owns the given player profile as Athlete or Parent/Guardian.
 * Email fallback matching strictly requires email_verified === true.
 */
function isPlayerOwner(request, playerData) {
  if (!request || !request.auth || !playerData || typeof playerData !== "object") {
    return { isAthlete: false, isParent: false, isOwner: false };
  }

  const uid = request.auth.uid;
  const verifiedEmail = getVerifiedAuthEmail(request);

  const playerAthleteEmail =
    typeof playerData.athleteEmail === "string"
      ? playerData.athleteEmail.trim().toLowerCase()
      : "";
  const playerGuardianEmail =
    typeof playerData.guardianEmail === "string"
      ? playerData.guardianEmail.trim().toLowerCase()
      : "";

  const isAthlete =
    (typeof playerData.athleteUid === "string" && playerData.athleteUid === uid) ||
    (verifiedEmail !== null && playerAthleteEmail !== "" && playerAthleteEmail === verifiedEmail);

  const isParent =
    (typeof playerData.guardianUid === "string" && playerData.guardianUid === uid) ||
    (verifiedEmail !== null && playerGuardianEmail !== "" && playerGuardianEmail === verifiedEmail);

  return {
    isAthlete,
    isParent,
    isOwner: isAthlete || isParent,
  };
}

/**
 * Timing-safe string comparison for secrets/access codes.
 */
function safeStringEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) {
    // Perform a dummy equal-length comparison to avoid short-circuit timing delta
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Resolve private player PII fields from artifacts/{appId}/private/data/playerPii/{playerId},
 * falling back to legacy public player fields ONLY when playerPii is missing/unset during rollout.
 */
function resolvePlayerPii(playerData = null, piiData = null) {
  const pii = piiData && typeof piiData === "object" ? piiData : null;
  const pub = playerData && typeof playerData === "object" ? playerData : {};

  const pickStr = (key, ...legacyKeys) => {
    if (pii && typeof pii[key] === "string" && pii[key].trim()) {
      return pii[key].trim();
    }
    if (!pii) {
      for (const k of [key, ...legacyKeys]) {
        if (typeof pub[k] === "string" && pub[k].trim()) {
          return pub[k].trim();
        }
      }
    }
    return "";
  };

  return {
    accessCode: pickStr("accessCode"),
    athleteEmail: pickStr("athleteEmail", "email"),
    guardianEmail: pickStr("guardianEmail", "parentEmail"),
    guardianName: pickStr("guardianName"),
    athleteUid:
      (typeof pub.athleteUid === "string" && pub.athleteUid.trim()) ||
      (typeof pii?.athleteUid === "string" && pii.athleteUid.trim()) ||
      null,
    guardianUid:
      (typeof pub.guardianUid === "string" && pub.guardianUid.trim()) ||
      (typeof pii?.guardianUid === "string" && pii.guardianUid.trim()) ||
      null,
  };
}

/**
 * Normalize/trim access codes and compare UTF-8 buffers in constant time.
 * Returns false if either value is empty/non-string or byte lengths differ.
 */
function safeCodeEquals(provided, stored) {
  if (typeof provided !== "string" || typeof stored !== "string") return false;
  const normalizedProvided = provided.trim();
  const normalizedStored = stored.trim();
  if (!normalizedProvided || !normalizedStored) return false;
  const bufA = Buffer.from(normalizedProvided, "utf8");
  const bufB = Buffer.from(normalizedStored, "utf8");
  if (bufA.length !== bufB.length) {
    // Perform a dummy equal-length comparison to avoid short-circuit timing delta
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Validate and trim an optional string field with a strict max length.
 */
function sanitizeOptionalString(value, fieldName, maxLen = 200) {
  if (value === undefined || value === null || value === "") return "";
  if (typeof value !== "string") {
    throw new HttpsError("invalid-argument", `Invalid ${fieldName}: must be a string.`);
  }
  const trimmed = value.trim();
  if (trimmed.length > maxLen) {
    throw new HttpsError(
      "invalid-argument",
      `Invalid ${fieldName}: exceeds maximum length of ${maxLen} characters.`
    );
  }
  return trimmed;
}

/**
 * Escape HTML special characters before interpolating strings into compliance emails.
 */
function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Strip CR/LF characters and cap length (default 200 chars) to prevent email header injection.
 */
function sanitizeEmailSubject(value, maxLength = 200) {
  return String(value ?? "")
    .replace(/[\r\n]/g, "")
    .trim()
    .slice(0, maxLength);
}

/**
 * Check a server-only failed-attempt sliding window in _rateLimits/{docId} without incrementing.
 * Throws resource-exhausted if recent failures >= maxAttempts.
 */
async function assertNotRateLimited(
  db,
  docId,
  {
    maxAttempts = 5,
    windowMs = 15 * 60 * 1000,
    now = Date.now(),
    message = "Too many failed access code attempts. Please try again later.",
  } = {}
) {
  const safeDocId = assertSafeId(docId, "rateLimitId");
  if (!Number.isInteger(maxAttempts) || maxAttempts < 1) {
    throw new HttpsError("internal", "Invalid rate limit configuration.");
  }

  const rateLimitRef = db.doc(`_rateLimits/${safeDocId}`);
  const snap = await rateLimitRef.get();
  if (!snap.exists) return;

  const data = snap.data() || {};
  const recentTimestamps = Array.isArray(data.timestamps)
    ? data.timestamps.filter((ts) => typeof ts === "number" && now - ts < windowMs)
    : [];

  if (recentTimestamps.length >= maxAttempts) {
    throw new HttpsError("resource-exhausted", message);
  }
}

/**
 * Atomically record a failed attempt in _rateLimits/{docId}, pruning expired entries.
 */
async function recordRateLimitFailure(
  db,
  docId,
  {
    windowMs = 15 * 60 * 1000,
    now = Date.now(),
    uid = null,
  } = {}
) {
  const safeDocId = assertSafeId(docId, "rateLimitId");
  const rateLimitRef = db.doc(`_rateLimits/${safeDocId}`);
  await db.runTransaction(async (tx) => {
    const snap = await tx.get(rateLimitRef);
    const data = snap.exists ? snap.data() || {} : {};
    const recentTimestamps = Array.isArray(data.timestamps)
      ? data.timestamps.filter((ts) => typeof ts === "number" && now - ts < windowMs)
      : [];
    recentTimestamps.push(now);
    tx.set(rateLimitRef, {
      ...(uid ? { uid } : {}),
      timestamps: recentTimestamps,
      updatedAt: now,
    });
  });
}

/**
 * Transactional per-UID sliding-window rate limiter stored in server-only _rateLimits/{docId}.
 */
async function enforceRateLimit(
  db,
  docId,
  {
    maxRequests,
    windowMs = 60 * 60 * 1000,
    now = Date.now(),
    uid = null,
    message = "Rate limit exceeded. Please try again later.",
  } = {}
) {
  const safeDocId = assertSafeId(docId, "rateLimitId");
  if (!Number.isInteger(maxRequests) || maxRequests < 1) {
    throw new HttpsError("internal", "Invalid rate limit configuration.");
  }

  const rateLimitRef = db.doc(`_rateLimits/${safeDocId}`);
  await db.runTransaction(async (tx) => {
    const snap = await tx.get(rateLimitRef);
    const data = snap.exists ? snap.data() || {} : {};
    const recentTimestamps = Array.isArray(data.timestamps)
      ? data.timestamps.filter((ts) => typeof ts === "number" && now - ts < windowMs)
      : [];

    if (recentTimestamps.length >= maxRequests) {
      throw new HttpsError("resource-exhausted", message);
    }

    recentTimestamps.push(now);
    tx.set(rateLimitRef, {
      ...(uid ? { uid } : {}),
      timestamps: recentTimestamps,
      updatedAt: now,
    });
  });
}

function ipv4ToInt(ip) {
  const parts = ip.split(".");
  if (parts.length !== 4) return null;
  let num = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const octet = Number(part);
    if (octet < 0 || octet > 255) return null;
    num = ((num << 8) | octet) >>> 0;
  }
  return num;
}

function inIpv4Cidr(ipInt, baseStr, prefixLen) {
  const baseInt = ipv4ToInt(baseStr);
  if (baseInt === null) return false;
  const mask = prefixLen === 0 ? 0 : (0xffffffff << (32 - prefixLen)) >>> 0;
  return (ipInt & mask) === (baseInt & mask);
}

function isBlockedIpv4(ip) {
  const ipInt = ipv4ToInt(ip);
  if (ipInt === null) return true;
  return (
    inIpv4Cidr(ipInt, "0.0.0.0", 8) ||       // Unspecified
    inIpv4Cidr(ipInt, "10.0.0.0", 8) ||      // RFC1918 private
    inIpv4Cidr(ipInt, "100.64.0.0", 10) ||   // CGNAT
    inIpv4Cidr(ipInt, "127.0.0.0", 8) ||     // Loopback
    inIpv4Cidr(ipInt, "169.254.0.0", 16) ||  // Link-local / Cloud metadata
    inIpv4Cidr(ipInt, "172.16.0.0", 12) ||   // RFC1918 private
    inIpv4Cidr(ipInt, "192.0.0.0", 24) ||    // IETF protocol
    inIpv4Cidr(ipInt, "192.0.2.0", 24) ||    // TEST-NET-1
    inIpv4Cidr(ipInt, "192.168.0.0", 16) ||  // RFC1918 private
    inIpv4Cidr(ipInt, "198.18.0.0", 15) ||   // Benchmarking
    inIpv4Cidr(ipInt, "198.51.100.0", 24) || // TEST-NET-2
    inIpv4Cidr(ipInt, "203.0.113.0", 24) ||  // TEST-NET-3
    inIpv4Cidr(ipInt, "224.0.0.0", 4) ||     // Multicast
    inIpv4Cidr(ipInt, "240.0.0.0", 4)        // Reserved / Broadcast
  );
}

function parseIpv6ToGroups(rawIp) {
  let ip = rawIp.toLowerCase();

  // Convert trailing embedded IPv4 (e.g. ::ffff:169.254.169.254) into two hex groups
  const lastColon = ip.lastIndexOf(":");
  const maybeIpv4 = ip.slice(lastColon + 1);
  if (maybeIpv4.includes(".")) {
    const v4Int = ipv4ToInt(maybeIpv4);
    if (v4Int === null) return null;
    const hi = ((v4Int >>> 16) & 0xffff).toString(16);
    const lo = (v4Int & 0xffff).toString(16);
    ip = `${ip.slice(0, lastColon + 1)}${hi}:${lo}`;
  }

  const halves = ip.split("::");
  if (halves.length > 2) return null;

  const left = halves[0] ? halves[0].split(":").filter(Boolean) : [];
  const right = halves.length === 2 && halves[1] ? halves[1].split(":").filter(Boolean) : [];

  if (halves.length === 1 && left.length !== 8) return null;
  if (halves.length === 2 && left.length + right.length >= 8) return null;

  const missing = halves.length === 2 ? 8 - (left.length + right.length) : 0;
  const full = [...left, ...Array(missing).fill("0"), ...right];
  if (full.length !== 8) return null;

  const groups = [];
  for (const seg of full) {
    if (!/^[0-9a-f]{1,4}$/.test(seg)) return null;
    groups.push(parseInt(seg, 16));
  }
  return groups;
}

/**
 * Return true if an IPv4 or IPv6 address belongs to a private, loopback,
 * link-local/metadata, CGNAT, unique-local, multicast, or unspecified range.
 */
function isBlockedIp(rawIp) {
  if (typeof rawIp !== "string" || !rawIp.trim()) return true;

  // Strip surrounding brackets and IPv6 zone IDs (e.g. [fe80::1%eth0])
  const cleaned = rawIp.trim().replace(/^\[|\]$/g, "").split("%")[0];
  const version = net.isIP(cleaned);

  if (version === 4) {
    return isBlockedIpv4(cleaned);
  }

  if (version === 6) {
    const groups = parseIpv6ToGroups(cleaned);
    if (!groups) return true;

    const allZero = groups.every((g) => g === 0);
    if (allZero) return true; // :: unspecified

    const isLoopback =
      groups[0] === 0 &&
      groups[1] === 0 &&
      groups[2] === 0 &&
      groups[3] === 0 &&
      groups[4] === 0 &&
      groups[5] === 0 &&
      groups[6] === 0 &&
      groups[7] === 1;
    if (isLoopback) return true; // ::1

    // IPv4-mapped IPv6 ::ffff:0:0/96
    const isIpv4Mapped =
      groups[0] === 0 &&
      groups[1] === 0 &&
      groups[2] === 0 &&
      groups[3] === 0 &&
      groups[4] === 0 &&
      groups[5] === 0xffff;
    if (isIpv4Mapped) {
      const a = (groups[6] >>> 8) & 0xff;
      const b = groups[6] & 0xff;
      const c = (groups[7] >>> 8) & 0xff;
      const d = groups[7] & 0xff;
      return isBlockedIpv4(`${a}.${b}.${c}.${d}`);
    }

    // IPv4-compatible ::/96 or NAT64 64:ff9b::/96
    const isIpv4Compat =
      groups[0] === 0 &&
      groups[1] === 0 &&
      groups[2] === 0 &&
      groups[3] === 0 &&
      groups[4] === 0 &&
      groups[5] === 0;
    const isNat64 =
      groups[0] === 0x0064 &&
      groups[1] === 0xff9b &&
      groups[2] === 0 &&
      groups[3] === 0 &&
      groups[4] === 0 &&
      groups[5] === 0;
    if (isIpv4Compat || isNat64) {
      const a = (groups[6] >>> 8) & 0xff;
      const b = groups[6] & 0xff;
      const c = (groups[7] >>> 8) & 0xff;
      const d = groups[7] & 0xff;
      return isBlockedIpv4(`${a}.${b}.${c}.${d}`);
    }

    // Unique-local fc00::/7
    if ((groups[0] & 0xfe00) === 0xfc00) return true;
    // Link-local fe80::/10
    if ((groups[0] & 0xffc0) === 0xfe80) return true;
    // Deprecated site-local fec0::/10
    if ((groups[0] & 0xffc0) === 0xfec0) return true;
    // Multicast ff00::/8
    if ((groups[0] & 0xff00) === 0xff00) return true;

    return false;
  }

  // Fail closed on unrecognized addresses
  return true;
}

/**
 * Strictly match a parsed hostname against exact hostnames or ".domain.tld" suffixes.
 */
function isHostnameAllowed(hostname, allowedHosts = []) {
  if (typeof hostname !== "string" || !hostname || !Array.isArray(allowedHosts)) return false;
  const host = hostname.toLowerCase().replace(/\.$/, "");
  if (!host) return false;

  for (const entry of allowedHosts) {
    if (typeof entry !== "string" || !entry) continue;
    const rule = entry.toLowerCase().trim();
    if (rule.startsWith(".")) {
      const bareDomain = rule.slice(1);
      if (host === bareDomain || host.endsWith(rule)) {
        return true;
      }
    } else if (host === rule) {
      return true;
    }
  }
  return false;
}

/**
 * Validate an external URL against HTTPS-only, default port, no credentials,
 * strict hostname allowlist, and resolved DNS IP restrictions.
 */
async function assertSafeExternalUrl(
  rawUrl,
  allowedHosts,
  lookupFn = dns.promises.lookup
) {
  if (typeof rawUrl !== "string") {
    throw new HttpsError("invalid-argument", "A valid HTTPS URL is required.");
  }
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > MAX_URL_LENGTH) {
    throw new HttpsError("invalid-argument", "A valid HTTPS URL is required.");
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new HttpsError("invalid-argument", "Malformed URL.");
  }

  if (parsed.protocol !== "https:") {
    throw new HttpsError("invalid-argument", "Only HTTPS URLs are permitted.");
  }

  if (parsed.username || parsed.password) {
    throw new HttpsError("invalid-argument", "URL credentials are not permitted.");
  }

  if (parsed.port && parsed.port !== "443") {
    throw new HttpsError("invalid-argument", "Non-standard ports are not permitted.");
  }

  const host = parsed.hostname.toLowerCase().replace(/\.$/, "");
  if (!isHostnameAllowed(host, allowedHosts)) {
    throw new HttpsError("invalid-argument", "URL host is not on the allowlist.");
  }

  if (net.isIP(host.replace(/^\[|\]$/g, ""))) {
    if (isBlockedIp(host)) {
      throw new HttpsError("invalid-argument", "Restricted IP address.");
    }
    return parsed;
  }

  let records;
  try {
    records = await lookupFn(host, { all: true });
  } catch {
    throw new HttpsError("invalid-argument", "Unable to resolve target hostname.");
  }

  const normalizedRecords = Array.isArray(records)
    ? records
    : records && records.address
    ? [records]
    : [];

  if (normalizedRecords.length === 0) {
    throw new HttpsError("invalid-argument", "Target hostname returned no DNS records.");
  }

  for (const record of normalizedRecords) {
    const address = typeof record === "string" ? record : record?.address;
    if (isBlockedIp(address)) {
      throw new HttpsError(
        "invalid-argument",
        "Target hostname resolves to a restricted network address."
      );
    }
  }

  return parsed;
}

async function readResponseWithLimit(res, maxBytes) {
  const contentLengthHeader = res.headers?.get?.("content-length");
  if (contentLengthHeader !== null && contentLengthHeader !== undefined) {
    const declaredSize = Number(contentLengthHeader);
    if (Number.isFinite(declaredSize) && declaredSize > maxBytes) {
      await res.body?.cancel?.().catch(() => {});
      throw new HttpsError(
        "invalid-argument",
        `Response exceeds maximum allowed size (${maxBytes} bytes).`
      );
    }
  }

  if (res.body && typeof res.body.getReader === "function") {
    const reader = res.body.getReader();
    const chunks = [];
    let totalBytes = 0;

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = Buffer.from(value);
        totalBytes += chunk.length;
        if (totalBytes > maxBytes) {
          await reader.cancel().catch(() => {});
          throw new HttpsError(
            "invalid-argument",
            `Response exceeds maximum allowed size (${maxBytes} bytes).`
          );
        }
        chunks.push(chunk);
      }
    } finally {
      reader.releaseLock?.();
    }

    return Buffer.concat(chunks, totalBytes);
  }

  // Fallback for mocked responses without a ReadableStream body
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length > maxBytes) {
    throw new HttpsError(
      "invalid-argument",
      `Response exceeds maximum allowed size (${maxBytes} bytes).`
    );
  }
  return buf;
}

/**
 * Perform an SSRF-safe HTTPS GET request with manual redirect validation,
 * timeout enforcement, optional Content-Type allowlisting, and streaming byte cap.
 */
async function safeFetch(
  rawUrl,
  {
    allowedHosts,
    maxBytes,
    timeoutMs = 10000,
    maxRedirects = 3,
    allowedContentTypes = null,
    headers = {},
    fetchFn = fetch,
    lookupFn = dns.promises.lookup,
  }
) {
  if (!Number.isFinite(maxBytes) || maxBytes <= 0) {
    throw new HttpsError("invalid-argument", "maxBytes must be a positive number.");
  }

  let currentUrl = rawUrl;
  const deadlineSignal = AbortSignal.timeout(timeoutMs);

  for (let hop = 0; hop <= maxRedirects; hop++) {
    const validatedUrl = await assertSafeExternalUrl(currentUrl, allowedHosts, lookupFn);

    const res = await fetchFn(validatedUrl.toString(), {
      method: "GET",
      headers,
      redirect: "manual",
      signal: deadlineSignal,
    });

    if (res.status >= 300 && res.status < 400) {
      await res.body?.cancel?.().catch(() => {});
      const location = res.headers?.get?.("location");
      if (!location || hop === maxRedirects) {
        throw new HttpsError("invalid-argument", "Too many redirects or missing redirect target.");
      }
      try {
        currentUrl = new URL(location, validatedUrl).toString();
      } catch {
        throw new HttpsError("invalid-argument", "Invalid redirect target.");
      }
      continue;
    }

    if (!res.ok) {
      await res.body?.cancel?.().catch(() => {});
      throw new HttpsError(
        "failed-precondition",
        `Upstream request failed with status ${res.status}.`
      );
    }

    const rawContentType = (res.headers?.get?.("content-type") || "")
      .split(";")[0]
      .trim()
      .toLowerCase();

    if (Array.isArray(allowedContentTypes) && allowedContentTypes.length > 0) {
      const normalizedAllowed = allowedContentTypes.map((t) => t.toLowerCase());
      if (!rawContentType || !normalizedAllowed.includes(rawContentType)) {
        await res.body?.cancel?.().catch(() => {});
        throw new HttpsError(
          "invalid-argument",
          `Disallowed content type: ${rawContentType || "unknown"}.`
        );
      }
    }

    const buffer = await readResponseWithLimit(res, maxBytes);
    return {
      buffer,
      contentType: rawContentType,
      finalUrl: validatedUrl.toString(),
      status: res.status,
    };
  }

  throw new HttpsError("invalid-argument", "Redirect limit exceeded.");
}

const ALLOWED_STORAGE_BUCKETS = new Set([
  "dna-ranking-app",
  "dna-ranking-app.appspot.com",
  "dna-ranking-app.firebasestorage.app",
]);

/**
 * Return canonical href iff rawUrl is a valid http: or https: URL; otherwise "".
 */
function sanitizeExternalHttpUrl(rawUrl) {
  if (typeof rawUrl !== "string") return "";
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > MAX_URL_LENGTH) return "";
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return "";
    }
    return parsed.href;
  } catch {
    return "";
  }
}

/**
 * Validate that an image proxy URL belongs strictly to this project's Firebase Storage bucket
 * (dna-ranking-app / dna-ranking-app.appspot.com / dna-ranking-app.firebasestorage.app).
 */
function assertAllowedImageProxyUrl(rawUrl, { allowEmulatorBucket = false } = {}) {
  if (typeof rawUrl !== "string" || !rawUrl.trim() || rawUrl.trim().length > MAX_URL_LENGTH) {
    throw new HttpsError("invalid-argument", "A valid HTTPS image URL is required.");
  }

  let parsed;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new HttpsError("invalid-argument", "Malformed image URL.");
  }

  if (parsed.protocol !== "https:") {
    throw new HttpsError("invalid-argument", "Only HTTPS URLs are permitted.");
  }
  if (parsed.username || parsed.password) {
    throw new HttpsError("invalid-argument", "URL credentials are not permitted.");
  }
  if (parsed.port && parsed.port !== "443") {
    throw new HttpsError("invalid-argument", "Non-standard ports are not permitted.");
  }

  const host = parsed.hostname.toLowerCase().replace(/\.$/, "");
  let bucket = "";

  if (host === "firebasestorage.googleapis.com") {
    const m = parsed.pathname.match(/^\/v0\/b\/([^/]+)\/o\/.+/);
    bucket = m ? decodeURIComponent(m[1]).toLowerCase() : "";
  } else if (host === "storage.googleapis.com") {
    const m = parsed.pathname.match(/^\/([^/]+)\/.+/);
    bucket = m ? decodeURIComponent(m[1]).toLowerCase() : "";
  } else {
    throw new HttpsError("invalid-argument", "URL host is not on the allowlist.");
  }

  const isEmulatorAllowed =
    allowEmulatorBucket &&
    (bucket === "demo-dna-test.appspot.com" || bucket === "demo-dna-test.firebasestorage.app");

  if (!ALLOWED_STORAGE_BUCKETS.has(bucket) && !isEmulatorAllowed) {
    throw new HttpsError(
      "invalid-argument",
      "Image URL must belong to this application's Firebase Storage bucket."
    );
  }

  return parsed;
}

const CONTACT_ROLES = Object.freeze([
  "Athlete",
  "Parent",
  "College Coach",
  "Event / Clinic Organizer",
  "General Inquiry",
]);

const EMAIL_FORMAT_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Extract the best-effort client IP from a Cloud Functions HTTP request.
 * Google Front End / Cloud Run appends the true client IP to the right of X-Forwarded-For.
 */
function extractClientIp(req) {
  const rawForwarded = req?.headers?.["x-forwarded-for"];
  const forwarded = Array.isArray(rawForwarded)
    ? rawForwarded.join(",")
    : typeof rawForwarded === "string"
    ? rawForwarded
    : "";
  if (forwarded) {
    const parts = forwarded
      .split(",")
      .map((segment) => segment.trim())
      .filter(Boolean);
    if (parts.length > 0) {
      return parts[parts.length - 1];
    }
  }
  if (typeof req?.ip === "string" && req.ip.trim()) {
    return req.ip.trim();
  }
  if (typeof req?.socket?.remoteAddress === "string" && req.socket.remoteAddress.trim()) {
    return req.socket.remoteAddress.trim();
  }
  return "unknown";
}

/**
 * Validate Origin (if present) against allowedOrigins and require JSON Content-Type
 * for public HTTP form endpoints to block cross-site text/plain POST bypasses.
 */
function validatePublicFormHeaders(req, allowedOrigins = ALLOWED_ORIGINS) {
  const rawOrigin = req?.headers?.origin;
  const origin = Array.isArray(rawOrigin)
    ? String(rawOrigin[0] || "").trim()
    : typeof rawOrigin === "string"
    ? rawOrigin.trim()
    : "";

  if (origin) {
    const origins = Array.isArray(allowedOrigins) ? allowedOrigins : [];
    const isAllowed = origins.some((entry) =>
      entry instanceof RegExp ? entry.test(origin) : entry === origin
    );
    if (!isAllowed) {
      return { ok: false, status: 403, error: "Forbidden origin." };
    }
  }

  const rawContentType = req?.headers?.["content-type"];
  const contentType = (
    Array.isArray(rawContentType)
      ? rawContentType.join(",")
      : typeof rawContentType === "string"
      ? rawContentType
      : ""
  )
    .trim()
    .toLowerCase();

  if (!contentType.includes("application/json")) {
    return { ok: false, status: 415, error: "Content-Type must be application/json." };
  }

  return { ok: true };
}

/**
 * Return a privacy-preserving SHA-256 prefix for per-IP rate-limiting keys.
 */
function hashClientIp(req) {
  return crypto
    .createHash("sha256")
    .update(extractClientIp(req))
    .digest("hex")
    .slice(0, 32);
}

/**
 * Safely parse a JSON object body from an HTTP request.
 */
function parseJsonBody(req) {
  const raw = req?.body;
  if (raw && typeof raw === "object" && !Array.isArray(raw) && !Buffer.isBuffer(raw)) {
    return raw;
  }
  if (typeof raw === "string" || Buffer.isBuffer(raw)) {
    try {
      const parsed = JSON.parse(Buffer.isBuffer(raw) ? raw.toString("utf8") : raw);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return parsed;
      }
    } catch {
      return null;
    }
  }
  return null;
}

/**
 * Validate and normalize an email address (trimmed, lowercased, <=254 chars, no CR/LF).
 */
function validateEmailInput(rawEmail) {
  if (typeof rawEmail !== "string") return null;
  if (/[\r\n]/.test(rawEmail)) return null;
  const normalized = rawEmail.trim().toLowerCase();
  if (!normalized || normalized.length > 254 || !EMAIL_FORMAT_REGEX.test(normalized)) {
    return null;
  }
  return normalized;
}

/**
 * Validate Weekly Flag Briefing subscription payload ({ email, website }).
 */
function validateBriefingPayload(body) {
  if (!body || typeof body !== "object") {
    return { honeypot: false, error: "Invalid request payload." };
  }
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return { honeypot: true };
  }
  const email = validateEmailInput(body.email);
  if (!email) {
    return { honeypot: false, error: "Please enter a valid email address." };
  }
  return { honeypot: false, email };
}

/**
 * Validate Contact Modal payload ({ name, email, role, message, website }).
 */
function validateContactPayload(body) {
  if (!body || typeof body !== "object") {
    return { honeypot: false, error: "Invalid request payload." };
  }
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return { honeypot: true };
  }
  if (typeof body.name !== "string") {
    return { honeypot: false, error: "Please enter your name (1-100 characters)." };
  }
  const name = body.name.replace(/[\r\n]+/g, " ").trim();
  if (name.length < 1 || name.length > 100) {
    return { honeypot: false, error: "Please enter your name (1-100 characters)." };
  }

  const email = validateEmailInput(body.email);
  if (!email) {
    return { honeypot: false, error: "Please enter a valid email address." };
  }

  const role = typeof body.role === "string" ? body.role.trim() : "";
  if (!CONTACT_ROLES.includes(role)) {
    return { honeypot: false, error: "Please select a valid role or topic." };
  }

  if (typeof body.message !== "string") {
    return { honeypot: false, error: "Please enter a message (10-2,000 characters)." };
  }
  const message = body.message.trim();
  if (message.length < 10 || message.length > 2000) {
    return { honeypot: false, error: "Please enter a message (10-2,000 characters)." };
  }

  return {
    honeypot: false,
    data: { name, email, role, message },
  };
}

/**
 * Build a plain-text Resend email payload for Contact Modal submissions.
 */
function buildContactEmailPayload({ name, email, role, message, now = new Date() }) {
  const timestampUtc = (now instanceof Date ? now : new Date(now)).toISOString();
  return {
    from: "RushLine Ratings <noreply@rushlineratings.com>",
    to: ["support@rushlineratings.com"],
    reply_to: email,
    subject: sanitizeEmailSubject(`[RushLine Contact - ${role}] ${name}`),
    text: [
      `Name: ${name}`,
      `Email: ${email}`,
      `Role / Topic: ${role}`,
      `Timestamp (UTC): ${timestampUtc}`,
      "",
      "Message:",
      message,
    ].join("\n"),
  };
}

const ACCESS_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const ACCESS_CODE_LENGTH = 10;

const SELF_SIGNUP_POSITIONS = Object.freeze([
  "QB",
  "WR",
  "RB",
  "DB",
  "LB",
  "RUSH",
  "ATH",
  "C",
]);

const WELCOME_EMAIL_ROLES = Object.freeze(["athlete", "parent", "recruiter"]);

/**
 * Generate a cryptographically random 10-character family access code.
 */
function generateServerAccessCode() {
  const bytes = crypto.randomBytes(ACCESS_CODE_LENGTH);
  let code = "";
  for (let i = 0; i < ACCESS_CODE_LENGTH; i++) {
    code += ACCESS_CODE_ALPHABET[bytes[i] % ACCESS_CODE_ALPHABET.length];
  }
  return code;
}

/**
 * Validate self-registration payload for Athlete / Parent free signup.
 * Enforces strict field bounds and strips CR/LF to prevent injection.
 */
function validateSelfSignupPayload(data) {
  if (!data || typeof data !== "object") {
    throw new HttpsError("invalid-argument", "Invalid registration payload.");
  }

  const appId = assertSafeId(data.appId, "appId");
  const role = data.role;
  if (role !== "athlete" && role !== "parent") {
    throw new HttpsError("invalid-argument", "Invalid role. Expected 'athlete' or 'parent'.");
  }

  const rawFullName = typeof data.fullName === "string" ? data.fullName.replace(/[\r\n]+/g, " ").trim() : "";
  if (!rawFullName || rawFullName.length > 120) {
    throw new HttpsError("invalid-argument", "Please enter your full name (1-120 characters).");
  }

  const rawAthleteName =
    role === "athlete"
      ? rawFullName
      : typeof data.athleteName === "string"
      ? data.athleteName.replace(/[\r\n]+/g, " ").trim()
      : "";
  if (!rawAthleteName || rawAthleteName.length > 120) {
    throw new HttpsError("invalid-argument", "Please enter the athlete's full name (1-120 characters).");
  }

  const gradYearNum = Number(String(data.gradYear ?? "").trim());
  if (!Number.isInteger(gradYearNum) || gradYearNum < 2025 || gradYearNum > 2038) {
    throw new HttpsError("invalid-argument", "Please select a valid graduation year (2025-2038).");
  }

  const primaryPos = typeof data.primaryPos === "string" ? data.primaryPos.trim().toUpperCase() : "";
  if (!SELF_SIGNUP_POSITIONS.includes(primaryPos)) {
    throw new HttpsError("invalid-argument", "Please select a valid primary position.");
  }

  const state = typeof data.state === "string" ? data.state.trim().toUpperCase() : "";
  if (!/^[A-Z]{2}$/.test(state)) {
    throw new HttpsError("invalid-argument", "Please enter a valid 2-letter state code.");
  }

  const city = sanitizeOptionalString(data.city, "city", 100);
  const externalClub = sanitizeOptionalString(data.highSchoolOrClub ?? data.externalClub, "highSchoolOrClub", 150);
  const phone = sanitizeOptionalString(data.phone, "phone", 40);
  const address = sanitizeOptionalString(data.address, "address", 200);
  const zip = sanitizeOptionalString(data.zip, "zip", 20);
  const guardianName = sanitizeOptionalString(data.guardianName, "guardianName", 120);

  let guardianEmail = "";
  if (data.guardianEmail !== undefined && data.guardianEmail !== null && String(data.guardianEmail).trim() !== "") {
    const parsedGuardianEmail = validateEmailInput(String(data.guardianEmail));
    if (!parsedGuardianEmail) {
      throw new HttpsError("invalid-argument", "Please enter a valid parent/guardian email address.");
    }
    guardianEmail = parsedGuardianEmail;
  }

  return {
    appId,
    role,
    fullName: rawFullName,
    athleteName: rawAthleteName,
    gradYear: gradYearNum,
    primaryPos,
    state,
    city,
    externalClub,
    phone,
    address,
    zip,
    guardianName,
    guardianEmail,
  };
}

/**
 * Build a role-tailored, mobile-friendly HTML + plain-text Resend welcome email payload.
 */
function buildWelcomeEmailPayload({ role, name, email }) {
  const normalizedEmail = validateEmailInput(email);
  if (!normalizedEmail) {
    throw new HttpsError("invalid-argument", "A valid recipient email is required.");
  }

  const cleanRole = WELCOME_EMAIL_ROLES.includes(role) ? role : "athlete";
  const cleanName = String(name || "")
    .replace(/[\r\n]+/g, " ")
    .trim()
    .slice(0, 120);
  const greetingName = cleanName || (cleanRole === "recruiter" ? "Coach" : "there");
  const safeGreeting = escapeHtml(greetingName);

  const roleConfigs = {
    athlete: {
      subject: "Welcome to RushLine Ratings — Your Athlete Locker Room Is Live",
      eyebrow: "ATHLETE LOCKER ROOM",
      headline: `Welcome to RushLine Ratings, ${greetingName}`,
      intro:
        "Your free Athlete Submitted profile is live right now. Complete your profile, share your film, and get ready for combine verification.",
      ctaLabel: "Open Athlete Locker Room",
      ctaUrl: "https://www.rushlineratings.com/athlete",
      quickLinks: [
        {
          label: "Complete Your Profile & 10-Second Readiness Checklist",
          url: "https://www.rushlineratings.com/athlete",
        },
        {
          label: "Upload Highlight Film (Hudl, YouTube & Instagram Reels Guide)",
          url: "https://www.rushlineratings.com/guides/film-guide",
        },
        {
          label: "Browse the 320+ College Flag Football Directory",
          url: "https://www.rushlineratings.com/colleges",
        },
        {
          label: "Find an Official Combine to Earn Your RushLine Verified Shield",
          url: "https://www.rushlineratings.com/events",
        },
      ],
    },
    parent: {
      subject: "Welcome to RushLine Ratings — Your Parent Dashboard Is Ready",
      eyebrow: "FAMILY COMPLIANCE DASHBOARD",
      headline: `Welcome to RushLine Ratings, ${greetingName}`,
      intro:
        "Your parent account is active. You have full oversight over your athlete's profile, college coach messages, and recruiting milestones.",
      ctaLabel: "Open Parent Dashboard",
      ctaUrl: "https://www.rushlineratings.com/parent",
      quickLinks: [
        {
          label: "Manage Athlete Profile & Compliance Inbox",
          url: "https://www.rushlineratings.com/parent",
        },
        {
          label: "Follow the 4-Year Flag Recruiting Timeline",
          url: "https://www.rushlineratings.com/guides/recruiting-timeline",
        },
        {
          label: "Browse the 320+ College Flag Football Directory",
          url: "https://www.rushlineratings.com/colleges",
        },
        {
          label: "Review NCAA, NAIA & NJCAA Eligibility Checklists",
          url: "https://www.rushlineratings.com/guides/eligibility",
        },
      ],
    },
    recruiter: {
      subject: "Welcome to RushLine Ratings — College Coach Portal Access",
      eyebrow: "COLLEGE RECRUITER PORTAL",
      headline: `Welcome to RushLine Ratings, ${greetingName}`,
      intro:
        "Thanks for registering with your .edu university address. Our staff reviews new college coach accounts quickly—once approved, your full prospect database, recruiting board, and program claim tools unlock automatically.",
      ctaLabel: "Open Scout Portal",
      ctaUrl: "https://www.rushlineratings.com/scout",
      quickLinks: [
        {
          label: "Check Your Scout Portal Status & Claim Your Program",
          url: "https://www.rushlineratings.com/scout",
        },
        {
          label: "Explore the National Leaderboard & Verified Standards",
          url: "https://www.rushlineratings.com/guides/verification-standards",
        },
        {
          label: "View the 320+ School College Directory",
          url: "https://www.rushlineratings.com/colleges",
        },
        {
          label: "See Upcoming Verified Combines & Prospect Days",
          url: "https://www.rushlineratings.com/events",
        },
      ],
    },
  };

  const cfg = roleConfigs[cleanRole];
  const linksHtml = cfg.quickLinks
    .map(
      (item) =>
        `<li style="margin: 0 0 10px 0;"><a href="${item.url}" style="color: #007A99; font-weight: 600; text-decoration: none;">${escapeHtml(
          item.label
        )} &rarr;</a></li>`
    )
    .join("");
  const linksText = cfg.quickLinks.map((item) => `- ${item.label}: ${item.url}`).join("\n");

  const html = `<!doctype html>
<html lang="en">
  <body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #0A192F;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f8fafc; padding: 24px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 560px; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;">
            <tr>
              <td style="background-color: #0A192F; padding: 24px 28px; border-bottom: 3px solid #00E5FF;">
                <p style="margin: 0 0 6px 0; font-size: 11px; font-weight: 700; letter-spacing: 0.14em; color: #00E5FF; text-transform: uppercase;">${cfg.eyebrow}</p>
                <h1 style="margin: 0; font-size: 22px; line-height: 1.25; font-weight: 800; color: #ffffff;">RushLine Ratings</h1>
                <p style="margin: 4px 0 0 0; font-size: 11px; color: #B8C4D0; letter-spacing: 0.08em; text-transform: uppercase;">Powered by DNA Athletics</p>
              </td>
            </tr>
            <tr>
              <td style="padding: 28px;">
                <h2 style="margin: 0 0 12px 0; font-size: 19px; line-height: 1.3; font-weight: 800; color: #0A192F;">Hi ${safeGreeting},</h2>
                <p style="margin: 0 0 20px 0; font-size: 14px; line-height: 1.6; color: #334155;">${escapeHtml(cfg.intro)}</p>
                <p style="margin: 0 0 24px 0;">
                  <a href="${cfg.ctaUrl}" style="display: inline-block; background-color: #007A99; color: #ffffff; text-decoration: none; font-size: 13px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; padding: 13px 22px; border-radius: 10px;">${escapeHtml(cfg.ctaLabel)}</a>
                </p>
                <p style="margin: 0 0 10px 0; font-size: 12px; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; color: #0A192F;">Quick-Start Links</p>
                <ul style="margin: 0 0 22px 0; padding-left: 18px; font-size: 14px; line-height: 1.5; color: #334155;">
                  ${linksHtml}
                </ul>
                <p style="margin: 0; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 12px; line-height: 1.6; color: #64748b;">
                  Questions about profiles, verification, or college listings? Reply to this email or contact <a href="mailto:support@rushlineratings.com" style="color: #007A99; font-weight: 600; text-decoration: none;">support@rushlineratings.com</a>.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = [
    `Hi ${greetingName},`,
    "",
    cfg.intro,
    "",
    `${cfg.ctaLabel}: ${cfg.ctaUrl}`,
    "",
    "Quick-Start Links:",
    linksText,
    "",
    "Need help? Email support@rushlineratings.com.",
    "— RushLine Ratings (Powered by DNA Athletics)",
  ].join("\n");

  return {
    from: "RushLine Ratings <noreply@rushlineratings.com>",
    to: [normalizedEmail],
    reply_to: "support@rushlineratings.com",
    subject: sanitizeEmailSubject(cfg.subject),
    html,
    text,
  };
}

module.exports = {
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
  CONTACT_ROLES,
  extractClientIp,
  validatePublicFormHeaders,
  hashClientIp,
  parseJsonBody,
  validateEmailInput,
  validateBriefingPayload,
  validateContactPayload,
  buildContactEmailPayload,
  SELF_SIGNUP_POSITIONS,
  WELCOME_EMAIL_ROLES,
  generateServerAccessCode,
  validateSelfSignupPayload,
  buildWelcomeEmailPayload,
};
