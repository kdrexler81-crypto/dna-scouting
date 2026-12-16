// api/chat.js
import crypto from 'node:crypto';
import { GoogleGenAI } from '@google/genai';

const MODEL_NAME = 'gemini-3.5-flash-lite';
const MAX_HISTORY_MESSAGES = 8;
const MAX_USER_MESSAGE_LENGTH = 1000;
const MAX_MODEL_MESSAGE_LENGTH = 800;
const MAX_TOTAL_CHARS = 4000;
const MAX_OUTPUT_TOKENS = 600;

const RATE_LIMIT_SHORT_MAX = 15;
const RATE_LIMIT_SHORT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_DAILY_MAX = 40;
const RATE_LIMIT_DAILY_WINDOW_MS = 24 * 60 * 60 * 1000;
export const MAX_STORE_KEYS = 5000;

const ALLOWED_PROD_ORIGINS = new Set([
  'https://www.rushlineratings.com',
  'https://rushlineratings.com',
  'https://www.dnaflagratings.com',
  'https://dnaflagratings.com',
]);

const VALID_ROLES = new Set(['athlete', 'parent', 'recruiter', 'scout', 'admin', 'public']);

const normalizeRole = (rawRole) => {
  const cleaned = String(rawRole || 'public').trim().toLowerCase();
  if (cleaned === 'recruiter') return 'scout';
  return VALID_ROLES.has(cleaned) ? cleaned : 'public';
};

export function isAllowedOrigin(originHeader, refererHeader, nodeEnv = process.env.NODE_ENV) {
  const checkSingle = (raw) => {
    if (typeof raw !== 'string' || !raw.trim()) return false;
    try {
      const parsed = new URL(raw.trim());
      if (ALLOWED_PROD_ORIGINS.has(parsed.origin)) return true;
      if (
        nodeEnv !== 'production' &&
        (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
        (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
      ) {
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  if (originHeader) return checkSingle(originHeader);
  if (refererHeader) return checkSingle(refererHeader);
  return false;
}

export function extractClientIp(req) {
  const headers = req?.headers || {};
  const vercelForwarded = headers['x-vercel-forwarded-for'] || headers['X-Vercel-Forwarded-For'];
  if (typeof vercelForwarded === 'string' && vercelForwarded.trim()) {
    const first = vercelForwarded.split(',')[0].trim();
    if (first) return first;
  }
  const realIp = headers['x-real-ip'] || headers['X-Real-IP'];
  if (typeof realIp === 'string' && realIp.trim()) {
    return realIp.trim();
  }
  const xff = headers['x-forwarded-for'] || headers['X-Forwarded-For'];
  if (typeof xff === 'string' && xff.trim()) {
    const first = xff.split(',')[0].trim();
    if (first) return first;
  }
  return req?.socket?.remoteAddress || 'unknown';
}

export function hashIp(ip) {
  return crypto.createHash('sha256').update(String(ip || 'unknown')).digest('hex').slice(0, 32);
}

/**
 * In-memory sliding-window IP rate limiter (15 req / 15 min AND 40 req / 24 hr).
 * Caps total stored keys to bound warm-lambda memory under spoofed-IP traffic.
 * Used as warm-instance fallback and for deterministic unit tests.
 */
export function createInMemoryRateLimiter({
  shortMax = RATE_LIMIT_SHORT_MAX,
  shortWindowMs = RATE_LIMIT_SHORT_WINDOW_MS,
  dailyMax = RATE_LIMIT_DAILY_MAX,
  dailyWindowMs = RATE_LIMIT_DAILY_WINDOW_MS,
  maxStoreKeys = MAX_STORE_KEYS,
} = {}) {
  const store = new Map();

  const pruneOrEvict = (now) => {
    if (store.size < maxStoreKeys) return;
    for (const [k, timestamps] of store.entries()) {
      const fresh = timestamps.filter((ts) => now - ts < dailyWindowMs);
      if (fresh.length === 0) {
        store.delete(k);
      } else if (fresh.length !== timestamps.length) {
        store.set(k, fresh);
      }
    }
    while (store.size >= maxStoreKeys) {
      const oldestKey = store.keys().next().value;
      if (oldestKey === undefined) break;
      store.delete(oldestKey);
    }
  };

  return async function checkLimit(ip, now = Date.now()) {
    const key = `chat_${hashIp(ip)}`;
    const hasKey = store.has(key);
    const existing = hasKey ? store.get(key) : [];
    const dailyTimestamps = existing.filter((ts) => now - ts < dailyWindowMs);
    const shortTimestamps = dailyTimestamps.filter((ts) => now - ts < shortWindowMs);

    if (shortTimestamps.length >= shortMax) {
      const oldestShort = shortTimestamps[0];
      const retryAfterSec = Math.max(1, Math.ceil((oldestShort + shortWindowMs - now) / 1000));
      store.set(key, dailyTimestamps);
      return { allowed: false, retryAfterSec };
    }

    if (dailyTimestamps.length >= dailyMax) {
      const oldestDaily = dailyTimestamps[0];
      const retryAfterSec = Math.max(1, Math.ceil((oldestDaily + dailyWindowMs - now) / 1000));
      store.set(key, dailyTimestamps);
      return { allowed: false, retryAfterSec };
    }

    if (!hasKey && store.size >= maxStoreKeys) {
      pruneOrEvict(now);
    }

    dailyTimestamps.push(now);
    store.set(key, dailyTimestamps);
    return { allowed: true, retryAfterSec: 0 };
  };
}

async function checkUpstashRateLimit(ip, { url, token }) {
  const key = `chat_${hashIp(ip)}`;
  const shortKey = `rl:${key}:15m`;
  const dailyKey = `rl:${key}:24h`;
  const pipeline = [
    ['INCR', shortKey],
    ['PEXPIRE', shortKey, String(RATE_LIMIT_SHORT_WINDOW_MS), 'NX'],
    ['PTTL', shortKey],
    ['INCR', dailyKey],
    ['PEXPIRE', dailyKey, String(RATE_LIMIT_DAILY_WINDOW_MS), 'NX'],
    ['PTTL', dailyKey],
  ];

  const res = await fetch(`${url.replace(/\/$/, '')}/pipeline`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(pipeline),
  });
  if (!res.ok) return null;
  const data = await res.json();
  if (!Array.isArray(data) || data.length < 6) return null;

  const shortCount = Number(data[0]?.result || 0);
  const shortTtlMs = Math.max(1000, Number(data[2]?.result || RATE_LIMIT_SHORT_WINDOW_MS));
  const dailyCount = Number(data[3]?.result || 0);
  const dailyTtlMs = Math.max(1000, Number(data[5]?.result || RATE_LIMIT_DAILY_WINDOW_MS));

  if (shortCount > RATE_LIMIT_SHORT_MAX) {
    return { allowed: false, retryAfterSec: Math.ceil(shortTtlMs / 1000) };
  }
  if (dailyCount > RATE_LIMIT_DAILY_MAX) {
    return { allowed: false, retryAfterSec: Math.ceil(dailyTtlMs / 1000) };
  }
  return { allowed: true, retryAfterSec: 0 };
}

const defaultMemoryLimiter = createInMemoryRateLimiter();

async function defaultRateLimiter(ip, now = Date.now()) {
  // 1. In-memory guard always runs first on warm lambda instances
  const memResult = await defaultMemoryLimiter(ip, now);
  if (!memResult.allowed) return memResult;

  // 2. Distributed Upstash / Vercel KV guard when configured
  const kvUrl = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const kvToken = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (kvUrl && kvToken) {
    try {
      const distributed = await checkUpstashRateLimit(ip, { url: kvUrl, token: kvToken });
      if (distributed) return distributed;
    } catch {
      // Fall back to in-memory guard if distributed store is transiently unreachable
    }
  }

  return memResult;
}

const buildSystemInstruction = (role) => `You are the official RushLine Ratings AI Site Assistant for rushlineratings.com (powered by DNA Athletics — verified girls' flag football recruiting, laser-timed clinic evaluations, national rankings, and collegiate women's flag football directory).

Current signed-in user role: ${role.toUpperCase()}.

STRICT RULES:
1. Stay strictly focused on RushLine Ratings (rushlineratings.com). If asked about unrelated topics, politely say you can only help with RushLine Ratings navigation and features.
2. Give short, friendly, step-by-step navigation instructions tailored to the user's role (${role}). Keep answers concise (typically 2-5 short bullet points or steps).
3. NEVER invent features, pages, buttons, tabs, pricing, or workflows that are not listed below.
4. For billing questions, account/login bugs, missing access codes, or technical issues requiring human support, direct the user to email support@rushlineratings.com.

VERIFIED SITE MAP & FEATURES (rushlineratings.com):
- Global Top Navigation Bar:
  - Desktop nav links (on wide screens) and the top-right "Menu" drawer give access to: Leaderboard (/), College Directory (/colleges), Events (/events), Families & Athletes (/for-athletes, /for-parents, /guides/*), and For Recruiters (/for-recruiters), plus Platform Features (/about) and DNA Athletics Clinics.
  - Signed-in users also have "Dashboard", "Account" (/account), and "Sign Out" (inside Menu).
  - Guests open "Menu" to sign in or register via Athlete Login, Parent Login, College Scout Login, or Coach / Admin Login.

- Public Hub / Home & Leaderboard (/):
  - Featured Athletes spotlight, National Leaderboard with "High School (9-12)" and "Middle School (6-8)" tabs (searchable by name, position, state, grad year), Live News Wire, Platform Showcase, Recently Added College Programs, and Instagram feed (@rushline_ratings).
  - RushLine Score: An objective rating calculated from verified laser-timed combine testing (40-yard dash, 5-10-5 shuttle, L-drill, display-only max speed MPH, broad/vertical jump) and position skill percentages (catching, throwing, flag pulling), adjusted by grade/age—never self-reported.

- Signing Up for an Evaluation (/events):
  - Open "Events" (/events) to browse upcoming RushLine Verified clinics, DNA Athletics combines, and college prospect camps and register.

- Claiming a Family / Athlete Profile:
  - After attending a verification clinic, families receive a Family Access Code.
  - Open "Menu" -> select "Athlete Login" or "Parent Login", switch to registration/claim, select the athlete's name, and enter the access code to link the account. If you don't have your code, email support@rushlineratings.com.

- Athlete Locker Room (/athlete) — 6 Tabs:
  1. "My Profile": Shows the "Recruiting Bio & Social Readiness" card at the top (10-Second Readiness Checklist + "Copy-Paste IG / X Bio" generator) above the embedded live scouting profile (with "Share" link button, "Auto-Fill", and "Customize Profile" for GPA, Hudl/YouTube film, Instagram Reels, awards, in-season stats, and college offers). The header also has "Copy Bio Link", "View Public Profile", and "Tips".
  2. "My Inbox": Parent-approved message threads with verified .edu college coaches. Athlete draft replies route to the parent/guardian for approval before being sent.
  3. "Profile Analytics": Total profile hits, verified .edu scout views, 14-day coach activity chart, and viewing colleges with "Pitch Coach Back".
  4. "Matches & Directory": Algorithmic college matches (National / Home Region / In-State) plus the full searchable College Directory with Target school starring, Questionnaires filter, and 1-click "Email Coaching Staff".
  5. "Recruiting Roadmap": 4-phase interactive recruiting checklist tracking milestones (auto-verifies profile claim, RushLine Score, GPA, highlight film, and in-season stats).
  6. "Graphic Studio": 8-step graphic builder for Committed, Offer, Top Schools, and Profile Cards with AI background removal and a scannable profile QR code.

- Family Inbox / Parent Dashboard (/parent):
  - Recruiting Radar summary (verified .edu coach views & Recruiting Roadmap % complete).
  - "Action Required: Inbound Scout Messages" queue ("Approve & Forward to Athlete" or "Reject & Block").
  - "Action Required: Athlete Draft Replies" queue ("Approve & Send to College" or "Delete Draft").
  - Header includes "Copy Bio Link", "View Public Profile", and "Tips".

- College Directory (/colleges):
  - Searchable national directory of NCAA DI-DIII, NAIA, NJCAA, 3C2A, USCAA, and Club women's flag football programs with filters for Division, State, "My Target Schools", "Has Questionnaire", and "Actively Recruiting". Coach emails, phones, and questionnaires become visible when signed in.

- Scout Portal (/scout) — 5 Tabs (for verified .edu college coaches):
  - Header includes "Claim & Set Team Needs" (claim your school, toggle the live green "Actively Recruiting" badge in the College Directory, and post class/position needs & camp notes) and "Tips".
  1. "Database": Search/filter prospects by name, school, club, position, class, state, "Has Film", "Verified Only", and "Uncommitted Only"; batch-move to board, view Coach Refs, click "Message" to start a thread, or export CSV.
  2. "Inbox": Compliance-approved, parent-moderated messaging threads with athletes (including read receipts).
  3. "Board": Drag-and-drop Kanban board ("High Priority", "Interested / Watch", "Pass / Archive"). Drag cards by the left grip handle across columns (or onto the Compare tab), add private staff notes ("+ Note"), click "Message" right on any card, or "Export Board to CSV".
  4. "Interested": Warm leads who starred your school as a Target School, with direct "Message", Board Status dropdown, and Film links.
  5. "Compare": Select up to 4 athletes from the filterable sidebar to compare metrics, film, Board Status, and click "Message" directly in each athlete's column header.
  - Scouts can also click "Message Athlete" directly in the top bar of any athlete's public profile page (/player/:id).

- Account Settings (/account):
  - Click "Account" in the top global navigation bar (or "Menu" -> "Account Settings") to edit contact details, password, notification preferences, scout CSV backup, or account deletion.`;

export function validateMessages(messages) {
  if (!Array.isArray(messages) || messages.length === 0) {
    return { error: 'Please provide at least one message.' };
  }
  if (messages.length > MAX_HISTORY_MESSAGES) {
    return { error: `Conversation history cannot exceed ${MAX_HISTORY_MESSAGES} messages.` };
  }

  const sanitized = [];
  let totalChars = 0;
  let prevRole = null;

  for (const msg of messages) {
    if (!msg || typeof msg !== 'object') {
      return { error: 'Each message must be an object with string content.' };
    }

    const rawText = msg.content !== undefined ? msg.content : msg.text;
    if (typeof rawText !== 'string') {
      return { error: 'Message content must be a string.' };
    }

    const trimmed = rawText.trim();
    if (!trimmed) {
      return { error: 'Message content cannot be empty.' };
    }

    const isModel = msg.role === 'assistant' || msg.role === 'model';
    const normalizedRole = isModel ? 'model' : 'user';

    if (trimmed.length > MAX_USER_MESSAGE_LENGTH) {
      return {
        error: `Messages must be ${MAX_USER_MESSAGE_LENGTH} characters or fewer.`,
      };
    }

    if (isModel && trimmed.length > MAX_MODEL_MESSAGE_LENGTH) {
      return {
        error: `Assistant history turns must be ${MAX_MODEL_MESSAGE_LENGTH} characters or fewer.`,
      };
    }

    if (isModel && prevRole === 'model') {
      return {
        error: 'Consecutive assistant turns are not allowed.',
      };
    }

    totalChars += trimmed.length;
    if (totalChars > MAX_TOTAL_CHARS) {
      return {
        error: `Total conversation size cannot exceed ${MAX_TOTAL_CHARS} characters.`,
      };
    }

    sanitized.push({
      role: normalizedRole,
      parts: [{ text: trimmed }],
    });
    prevRole = normalizedRole;
  }

  if (sanitized.length === 0 || sanitized[0].role !== 'user' || sanitized[sanitized.length - 1].role !== 'user') {
    return { error: 'Conversation must start and end with a non-empty user message.' };
  }

  return { sanitized };
}

export function createChatHandler({
  rateLimiter = defaultRateLimiter,
  generateReply = null,
  getApiKey = () => process.env.GEMINI_API_KEY,
  getNodeEnv = () => process.env.NODE_ENV,
} = {}) {
  return async function handler(req, res) {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return res.status(405).json({ error: 'Method not allowed. Use POST.' });
    }

    // 1. Strict Origin / Referer enforcement
    const headers = req.headers || {};
    const origin = headers.origin || headers.Origin;
    const referer = headers.referer || headers.Referer;
    if (!isAllowedOrigin(origin, referer, getNodeEnv())) {
      return res.status(403).json({ error: 'Forbidden origin.' });
    }

    // 2. Server-side per-IP rate limiting
    const clientIp = extractClientIp(req);
    const limitResult = await rateLimiter(clientIp);
    if (!limitResult?.allowed) {
      const retrySec = Math.max(1, Number(limitResult?.retryAfterSec || 60));
      res.setHeader('Retry-After', String(retrySec));
      return res.status(429).json({
        error: 'Too many requests. Please wait a bit before sending another message.',
      });
    }

    const apiKey = getApiKey();
    if (!generateReply && (!apiKey || !String(apiKey).trim())) {
      return res.status(500).json({
        error: 'AI assistant is not configured on this server.',
      });
    }

    let body = req.body;
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch {
        return res.status(400).json({ error: 'Invalid JSON request body.' });
      }
    }

    const { messages, userRole } = body || {};
    const { sanitized, error: validationError } = validateMessages(messages);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const role = normalizeRole(userRole);
    const systemInstruction = buildSystemInstruction(role);

    try {
      let reply = '';
      if (generateReply) {
        reply = String(
          (await generateReply({
            model: MODEL_NAME,
            contents: sanitized,
            config: {
              systemInstruction,
              temperature: 0.3,
              maxOutputTokens: MAX_OUTPUT_TOKENS,
            },
          })) || ''
        ).trim();
      } else {
        const ai = new GoogleGenAI({ apiKey });
        const response = await ai.models.generateContent({
          model: MODEL_NAME,
          contents: sanitized,
          config: {
            systemInstruction,
            temperature: 0.3,
            maxOutputTokens: MAX_OUTPUT_TOKENS,
          },
        });
        reply = (response?.text || '').trim();
      }

      if (!reply) {
        return res.status(502).json({
          error: 'The assistant returned an empty response. Please try again.',
        });
      }

      return res.status(200).json({ reply });
    } catch (err) {
      console.error('Gemini chat API error:', err?.message || err);
      return res.status(502).json({
        error: 'Unable to reach the DNA AI Assistant right now. Please try again shortly.',
      });
    }
  };
}

export default createChatHandler();
