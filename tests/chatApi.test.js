import { describe, it, expect, vi } from 'vitest';
import {
  createChatHandler,
  createInMemoryRateLimiter,
  extractClientIp,
  isAllowedOrigin,
  MAX_STORE_KEYS,
  validateMessages,
} from '../api/chat.js';

function createMockRes() {
  const headers = {};
  const res = {
    statusCode: 200,
    headers,
    body: null,
    setHeader(name, value) {
      headers[name.toLowerCase()] = value;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
  return res;
}

function makeReq({
  method = 'POST',
  origin = 'https://www.dnaflagratings.com',
  referer = undefined,
  ip = '203.0.113.10',
  body = { messages: [{ role: 'user', content: 'How do I claim my profile?' }], userRole: 'public' },
} = {}) {
  const headers = {};
  if (origin) headers.origin = origin;
  if (referer) headers.referer = referer;
  if (ip) headers['x-forwarded-for'] = ip;
  return { method, headers, body };
}

describe('POST /api/chat hardening', () => {
  it('enforces strict Origin/Referer allowlist in production and dev', () => {
    expect(isAllowedOrigin('https://www.rushlineratings.com', undefined, 'production')).toBe(true);
    expect(isAllowedOrigin('https://rushlineratings.com', undefined, 'production')).toBe(true);
    expect(isAllowedOrigin(undefined, 'https://www.rushlineratings.com/events', 'production')).toBe(true);
    expect(isAllowedOrigin('https://www.dnaflagratings.com', undefined, 'production')).toBe(true);
    expect(isAllowedOrigin('https://dnaflagratings.com', undefined, 'production')).toBe(true);
    expect(isAllowedOrigin(undefined, 'https://www.dnaflagratings.com/camps', 'production')).toBe(true);
    expect(isAllowedOrigin('https://evil.example.com', undefined, 'production')).toBe(false);
    expect(isAllowedOrigin('http://localhost:5173', undefined, 'production')).toBe(false);
    expect(isAllowedOrigin(undefined, undefined, 'production')).toBe(false);
    expect(isAllowedOrigin('http://localhost:5173', undefined, 'development')).toBe(true);
  });

  it('rejects non-POST methods with 405 and unauthorized origins with 403', async () => {
    const handler = createChatHandler({
      rateLimiter: createInMemoryRateLimiter(),
      generateReply: vi.fn().mockResolvedValue('ok'),
      getNodeEnv: () => 'production',
    });

    const getRes = createMockRes();
    await handler(makeReq({ method: 'GET' }), getRes);
    expect(getRes.statusCode).toBe(405);

    const badOriginRes = createMockRes();
    await handler(makeReq({ origin: 'https://attacker.evil' }), badOriginRes);
    expect(badOriginRes.statusCode).toBe(403);

    const missingOriginRes = createMockRes();
    await handler(makeReq({ origin: null, referer: null }), missingOriginRes);
    expect(missingOriginRes.statusCode).toBe(403);
  });

  it('enforces per-IP 15-minute and 24-hour rate limits with 429 and Retry-After', async () => {
    const limiter = createInMemoryRateLimiter({ shortMax: 15, dailyMax: 40 });
    const handler = createChatHandler({
      rateLimiter: limiter,
      generateReply: vi.fn().mockResolvedValue('Helpful answer'),
      getNodeEnv: () => 'production',
    });

    for (let i = 0; i < 15; i++) {
      const res = createMockRes();
      await handler(makeReq({ ip: '198.51.100.42' }), res);
      expect(res.statusCode).toBe(200);
    }

    // 16th request within 15 min MUST be rate-limited
    const blockedRes = createMockRes();
    await handler(makeReq({ ip: '198.51.100.42' }), blockedRes);
    expect(blockedRes.statusCode).toBe(429);
    expect(Number(blockedRes.headers['retry-after'])).toBeGreaterThan(0);

    // Different IP is still allowed
    const otherIpRes = createMockRes();
    await handler(makeReq({ ip: '198.51.100.99' }), otherIpRes);
    expect(otherIpRes.statusCode).toBe(200);

    // Direct daily-window check (40/day)
    const dailyLimiter = createInMemoryRateLimiter({ shortMax: 100, dailyMax: 40 });
    const baseNow = 1_700_000_000_000;
    for (let i = 0; i < 40; i++) {
      const r = await dailyLimiter('198.51.100.77', baseNow + i * 1000);
      expect(r.allowed).toBe(true);
    }
    const dayBlocked = await dailyLimiter('198.51.100.77', baseNow + 50_000);
    expect(dayBlocked.allowed).toBe(false);
    expect(dayBlocked.retryAfterSec).toBeGreaterThan(0);
  });

  it('validates message count, types, individual caps, model turn caps, consecutive model turns, and total char cap', () => {
    // > 8 messages
    const nineMsgs = Array.from({ length: 9 }, (_, i) => ({
      role: i % 2 === 0 ? 'user' : 'assistant',
      content: 'hi',
    }));
    expect(validateMessages(nineMsgs).error).toMatch(/exceed 8/);

    // Non-string content
    expect(validateMessages([{ role: 'user', content: { nested: true } }]).error).toMatch(/string/);
    expect(validateMessages([{ role: 'user', content: 12345 }]).error).toMatch(/string/);

    // Individual message > 1000 chars
    expect(validateMessages([{ role: 'user', content: 'a'.repeat(1001) }]).error).toMatch(/1000/);

    // Model turn > 800 chars
    expect(
      validateMessages([
        { role: 'user', content: 'hi' },
        { role: 'assistant', content: 'b'.repeat(801) },
        { role: 'user', content: 'next' },
      ]).error
    ).toMatch(/800/);

    // Consecutive model turns
    expect(
      validateMessages([
        { role: 'user', content: 'hi' },
        { role: 'assistant', content: 'one' },
        { role: 'model', content: 'two' },
        { role: 'user', content: 'next' },
      ]).error
    ).toMatch(/Consecutive assistant/);

    // Total chars across all messages > 4000
    expect(
      validateMessages([
        { role: 'user', content: 'a'.repeat(1000) },
        { role: 'assistant', content: 'b'.repeat(800) },
        { role: 'user', content: 'c'.repeat(1000) },
        { role: 'assistant', content: 'd'.repeat(800) },
        { role: 'user', content: 'e'.repeat(500) },
      ]).error
    ).toMatch(/4000/);
  });

  it('passes explicit maxOutputTokens cap (600) to Gemini and returns 200 for valid requests', async () => {
    const generateReply = vi.fn().mockResolvedValue('Go to Menu -> Prospect Days & Camps.');
    const handler = createChatHandler({
      rateLimiter: createInMemoryRateLimiter(),
      generateReply,
      getNodeEnv: () => 'production',
    });

    const res = createMockRes();
    await handler(
      makeReq({
        body: {
          messages: [{ role: 'user', content: 'Where do I sign up for a camp?' }],
          userRole: 'athlete',
        },
      }),
      res
    );

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ reply: 'Go to Menu -> Prospect Days & Camps.' });
    expect(generateReply).toHaveBeenCalledTimes(1);
    expect(generateReply.mock.calls[0][0].config.maxOutputTokens).toBe(600);
  });

  it('prefers x-vercel-forwarded-for and x-real-ip over spoofable x-forwarded-for', () => {
    expect(
      extractClientIp({
        headers: {
          'x-vercel-forwarded-for': '198.51.100.1, 10.0.0.1',
          'x-real-ip': '198.51.100.2',
          'x-forwarded-for': '203.0.113.99',
        },
        socket: { remoteAddress: '127.0.0.1' },
      })
    ).toBe('198.51.100.1');

    expect(
      extractClientIp({
        headers: {
          'x-real-ip': '198.51.100.2',
          'x-forwarded-for': '203.0.113.99',
        },
        socket: { remoteAddress: '127.0.0.1' },
      })
    ).toBe('198.51.100.2');

    expect(
      extractClientIp({
        headers: {
          'x-forwarded-for': '203.0.113.99, 10.0.0.5',
        },
        socket: { remoteAddress: '127.0.0.1' },
      })
    ).toBe('203.0.113.99');

    expect(
      extractClientIp({
        headers: {},
        socket: { remoteAddress: '127.0.0.1' },
      })
    ).toBe('127.0.0.1');
  });

  it('caps in-memory rate-limit store size by pruning expired keys and evicting oldest keys', async () => {
    expect(MAX_STORE_KEYS).toBe(5000);

    // 1. Evicts oldest active key when maxStoreKeys is reached
    const limiter = createInMemoryRateLimiter({
      shortMax: 1,
      dailyMax: 10,
      maxStoreKeys: 3,
    });
    const t0 = 1_700_000_000_000;

    expect((await limiter('198.51.100.1', t0)).allowed).toBe(true);
    expect((await limiter('198.51.100.1', t0 + 1000)).allowed).toBe(false);
    expect((await limiter('198.51.100.2', t0 + 2000)).allowed).toBe(true);
    expect((await limiter('198.51.100.3', t0 + 3000)).allowed).toBe(true);

    // 4th distinct IP forces eviction of the oldest key (198.51.100.1)
    expect((await limiter('198.51.100.4', t0 + 4000)).allowed).toBe(true);
    // 198.51.100.2 is still tracked and rate-limited, while evicted 198.51.100.1 was cleared
    expect((await limiter('198.51.100.2', t0 + 5000)).allowed).toBe(false);
    expect((await limiter('198.51.100.1', t0 + 6000)).allowed).toBe(true);
  });
});
