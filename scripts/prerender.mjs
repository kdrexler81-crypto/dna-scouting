// scripts/prerender.mjs
// Build-time pre-renderer for RushLine Ratings public SEO routes.
// Runs in pure Node.js using Vite's SSR bundle (no headless browser binary needed on Vercel).
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const ssrDir = path.join(rootDir, 'dist-ssr');
const CANONICAL_ORIGIN = 'https://www.rushlineratings.com';

const escapeHtmlAttr = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const escapeHtmlText = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const serializeJsonLd = (data) =>
  JSON.stringify(data).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');

function applyHeadMeta(templateHtml, route, seo) {
  const canonicalPath = seo.canonicalPath || route;
  const canonicalHref = `${CANONICAL_ORIGIN}${canonicalPath === '/' ? '/' : canonicalPath}`;
  const title = seo.title || 'RushLine Ratings | Verified Flag Football Rankings & Recruiting';
  const description =
    seo.description ||
    'The Standard for Verified Flag Football Rankings & Recruiting. Powered by DNA Athletics.';
  const ogTitle = seo.ogTitle || title;
  const ogDescription = seo.ogDescription || description;
  const ogImage = seo.ogImage || `${CANONICAL_ORIGIN}/images/brand/og-image.webp`;

  let out = templateHtml;

  out = out.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtmlText(title)}</title>`);
  out = out.replace(
    /<meta\s+name="description"[\s\S]*?\/>/i,
    `<meta name="description" content="${escapeHtmlAttr(description)}" />`
  );
  out = out.replace(
    /<link\s+rel="canonical"[\s\S]*?\/>/i,
    `<link rel="canonical" href="${escapeHtmlAttr(canonicalHref)}" />`
  );
  out = out.replace(
    /<meta\s+property="og:url"[\s\S]*?\/>/i,
    `<meta property="og:url" content="${escapeHtmlAttr(canonicalHref)}" />`
  );
  out = out.replace(
    /<meta\s+property="og:title"[\s\S]*?\/>/i,
    `<meta property="og:title" content="${escapeHtmlAttr(ogTitle)}" />`
  );
  out = out.replace(
    /<meta\s+property="og:description"[\s\S]*?\/>/i,
    `<meta property="og:description" content="${escapeHtmlAttr(ogDescription)}" />`
  );
  out = out.replace(
    /<meta\s+property="og:image"[\s\S]*?\/>/i,
    `<meta property="og:image" content="${escapeHtmlAttr(ogImage)}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:title"[\s\S]*?\/>/i,
    `<meta name="twitter:title" content="${escapeHtmlAttr(ogTitle)}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:description"[\s\S]*?\/>/i,
    `<meta name="twitter:description" content="${escapeHtmlAttr(ogDescription)}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:image"[\s\S]*?\/>/i,
    `<meta name="twitter:image" content="${escapeHtmlAttr(ogImage)}" />`
  );

  // Strip any pre-existing JSON-LD block and inject route-specific structured data
  out = out.replace(/<script[^>]*data-rushline-jsonld="true"[^>]*>[\s\S]*?<\/script>\s*/gi, '');
  if (seo.jsonLd) {
    const jsonLdTag = `    <script type="application/ld+json" data-rushline-jsonld="true">${serializeJsonLd(
      seo.jsonLd
    )}</script>\n  </head>`;
    out = out.replace('</head>', jsonLdTag);
  }

  return out;
}

async function run() {
  const templatePath = path.join(distDir, 'index.html');
  const templateHtml = await fs.readFile(templatePath, 'utf8');
  const ssrEntryPath = pathToFileURL(path.join(ssrDir, 'entry-server.js')).href;

  try {
    const { render, PRERENDER_ROUTES } = await import(ssrEntryPath);

    for (const route of PRERENDER_ROUTES) {
      const { html, seo } = render(route);
      let pageHtml = applyHeadMeta(templateHtml, route, seo);
      pageHtml = pageHtml.replace(
        '<div id="root"></div>',
        `<div id="root" data-prerender-path="${escapeHtmlAttr(route)}">${html}</div>`
      );

      if (pageHtml.includes('0 Prospects') || pageHtml.includes('0 Schools')) {
        throw new Error(`Pre-rendered route ${route} leaked zero-state counter copy.`);
      }
      if (/dnaflagratings\.com/i.test(pageHtml)) {
        throw new Error(`Pre-rendered route ${route} leaked legacy dnaflagratings.com URL.`);
      }

      const targetPath =
        route === '/'
          ? templatePath
          : path.join(distDir, route.replace(/^\/+/, ''), 'index.html');
      await fs.mkdir(path.dirname(targetPath), { recursive: true });
      await fs.writeFile(targetPath, pageHtml, 'utf8');
    }

    console.log(
      `[prerender] Pre-rendered ${PRERENDER_ROUTES.length} public routes into dist/: ${PRERENDER_ROUTES.join(', ')}`
    );
  } finally {
    await fs.rm(ssrDir, { recursive: true, force: true });
  }
}

run().catch((err) => {
  console.error('[prerender] Failed:', err);
  process.exit(1);
});
