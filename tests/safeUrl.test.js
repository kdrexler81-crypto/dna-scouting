import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import { safeHttpUrl, getVideoEmbedUrl } from '../src/utils/safeUrl.js';
import { generateRandomAccessCode } from '../src/utils/accessCode.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

describe('safeHttpUrl', () => {
  it('accepts valid https and http URLs', () => {
    expect(safeHttpUrl('https://www.hudl.com/video/3/12345/abcdef')).toBe(
      'https://www.hudl.com/video/3/12345/abcdef'
    );
    expect(safeHttpUrl('  http://example.com/path?a=1  ')).toBe('http://example.com/path?a=1');
  });

  it('rejects javascript:, data:, vbscript:, malformed, empty, and non-string inputs', () => {
    const unsafe = [
      'javascript:alert(1)',
      '  JAVASCRIPT:alert(document.domain)  ',
      'javascript:alert(1)//https://www.hudl.com/video/123',
      'data:text/html,<script>alert(1)</script>',
      'vbscript:msgbox(1)',
      'file:///etc/passwd',
      'not a url',
      '',
      '   ',
      null,
      undefined,
      12345,
      {},
    ];
    for (const input of unsafe) {
      expect(safeHttpUrl(input), `Expected ${String(input)} to return null`).toBeNull();
    }
  });
});

describe('getVideoEmbedUrl', () => {
  it('canonicalizes valid HTTPS YouTube and Hudl URLs', () => {
    expect(getVideoEmbedUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe(
      'https://www.youtube.com/embed/dQw4w9WgXcQ?rel=0'
    );
    expect(getVideoEmbedUrl('https://youtu.be/dQw4w9WgXcQ?t=12')).toBe(
      'https://www.youtube.com/embed/dQw4w9WgXcQ?rel=0'
    );
    expect(getVideoEmbedUrl('https://m.youtube.com/shorts/dQw4w9WgXcQ')).toBe(
      'https://www.youtube.com/embed/dQw4w9WgXcQ?rel=0'
    );
    expect(getVideoEmbedUrl('https://www.hudl.com/video/3/12345/abcdef')).toBe(
      'https://www.hudl.com/embed/video/3/12345/abcdef'
    );
    expect(getVideoEmbedUrl('https://hudl.com/embed/video/3/12345/abcdef')).toBe(
      'https://www.hudl.com/embed/video/3/12345/abcdef'
    );
    expect(
      getVideoEmbedUrl('<iframe src="https://www.hudl.com/embed/video/3/12345/abcdef"></iframe>')
    ).toBe('https://www.hudl.com/embed/video/3/12345/abcdef');
  });

  it('rejects javascript:, data:, non-HTTPS, spoofed substrings, and unauthorized hosts', () => {
    const malicious = [
      'javascript:alert(1)//hudl.com/embed/video/3/12345',
      '<iframe src="javascript:alert(1)//hudl.com/embed/video/3/12345"></iframe>',
      'data:text/html,<script>alert(1)</script>//hudl.com/embed/video/1',
      'http://www.hudl.com/embed/video/3/12345/abcdef',
      'http://www.youtube.com/watch?v=dQw4w9WgXcQ',
      'https://evil-hudl.com/embed/video/3/12345/abcdef',
      'https://hudl.com.evil.com/embed/video/3/12345/abcdef',
      'https://evil.com/?hudl.com/embed/video/3/12345/abcdef',
      'https://www.hudl.com/embed/video/3/../secret',
      'https://www.youtube.com/watch?v=short',
      'https://vimeo.com/123456789',
      '',
      null,
      undefined,
    ];
    for (const input of malicious) {
      expect(getVideoEmbedUrl(input), `Expected ${String(input)} to return null`).toBeNull();
    }
  });
});

describe('generateRandomAccessCode', () => {
  it('generates 10-char cryptographically random codes matching /^[A-HJ-NP-Z2-9]{10}$/ with distinct consecutive outputs', () => {
    const first = generateRandomAccessCode();
    const second = generateRandomAccessCode();

    expect(first).toHaveLength(10);
    expect(second).toHaveLength(10);
    expect(first).toMatch(/^[A-HJ-NP-Z2-9]{10}$/);
    expect(second).toMatch(/^[A-HJ-NP-Z2-9]{10}$/);
    expect(first).not.toBe(second);
  });

  it('AdminPanel.jsx contains zero occurrences of legacy getStableCodeFromId or _DNA_SALT', () => {
    const adminPanelSource = readFileSync(
      path.resolve(__dirname, '../src/pages/AdminPanel.jsx'),
      'utf8'
    );
    expect(adminPanelSource).not.toContain('getStableCodeFromId');
    expect(adminPanelSource).not.toContain('_DNA_SALT');
  });
});
