// src/utils/safeUrl.js

const YOUTUBE_HOSTS = new Set([
  'www.youtube.com',
  'youtube.com',
  'm.youtube.com',
  'youtu.be',
]);

const HUDL_HOSTS = new Set([
  'www.hudl.com',
  'hudl.com',
]);

const YOUTUBE_ID_REGEX = /^[A-Za-z0-9_-]{11}$/;
const HUDL_EMBED_PATH_REGEX = /^\/embed\/video\/([A-Za-z0-9/_-]+)$/;
const HUDL_VIDEO_PATH_REGEX = /^\/video\/([A-Za-z0-9/_-]+)$/;

/**
 * Strictly validate an external HTTP(S) URL.
 * Returns canonical parsed.href ONLY for http: or https: URLs; otherwise null.
 */
export function safeHttpUrl(rawUrl) {
  if (typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return parsed.href;
  } catch {
    return null;
  }
}

/**
 * Strictly validate and canonicalize YouTube / Hudl embed URLs for <iframe src>.
 * Never uses substring matching. Requires https: protocol and exact allowlisted hostnames.
 */
export function getVideoEmbedUrl(rawUrl) {
  if (typeof rawUrl !== 'string') return null;
  let candidate = rawUrl.trim();
  if (!candidate) return null;

  // Support pasted <iframe src="..."> snippets safely by extracting src and validating with URL()
  const iframeSrcMatch = candidate.match(/<iframe\b[^>]*\bsrc=["']([^"']+)["']/i);
  if (iframeSrcMatch) {
    candidate = iframeSrcMatch[1].trim();
  }

  let parsed;
  try {
    parsed = new URL(candidate);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:') {
    return null;
  }

  const host = parsed.hostname.toLowerCase();

  if (YOUTUBE_HOSTS.has(host)) {
    let videoId = '';
    if (host === 'youtu.be') {
      videoId = parsed.pathname.replace(/^\/+/, '').split('/')[0] || '';
    } else if (parsed.pathname === '/watch') {
      videoId = parsed.searchParams.get('v') || '';
    } else {
      const match = parsed.pathname.match(/^\/(?:embed|shorts)\/([A-Za-z0-9_-]{11})(?:\/|$)/);
      videoId = match ? match[1] : '';
    }

    if (YOUTUBE_ID_REGEX.test(videoId)) {
      return `https://www.youtube.com/embed/${videoId}?rel=0`;
    }
    return null;
  }

  if (HUDL_HOSTS.has(host)) {
    if (candidate.includes('..') || /%2e%2e/i.test(candidate) || parsed.pathname.includes('..')) {
      return null;
    }
    const embedMatch = parsed.pathname.match(HUDL_EMBED_PATH_REGEX);
    if (embedMatch) {
      return `https://www.hudl.com/embed/video/${embedMatch[1]}`;
    }
    const videoMatch = parsed.pathname.match(HUDL_VIDEO_PATH_REGEX);
    if (videoMatch) {
      return `https://www.hudl.com/embed/video/${videoMatch[1]}`;
    }
    return null;
  }

  return null;
}
