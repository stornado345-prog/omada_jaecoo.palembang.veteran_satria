import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnv } from 'vite';
import { SEO_PAGES, SEO_SITE_NAME } from '../src/lib/seoPages';
import { buildStructuredData } from '../src/lib/seoStructuredData';
import { SEED_SETTINGS, SEED_VEHICLES } from '../src/data/seedCatalog';
import type { SeoPage } from '../src/lib/seoPages';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outputRoot = path.join(projectRoot, 'dist');
const env = loadEnv('production', projectRoot, 'VITE_');
const configuredSiteUrl = process.env.VITE_SITE_URL || env.VITE_SITE_URL || '';

function normalizeSiteUrl(value: string): string {
  if (!value.trim()) return '';
  const url = new URL(value.trim());
  if (!['http:', 'https:'].includes(url.protocol) || url.search || url.hash) {
    throw new Error('VITE_SITE_URL must be an http(s) site root without query or hash.');
  }
  return url.toString().replace(/\/+$/, '');
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function absoluteUrl(siteUrl: string, routePath: string): string {
  return new URL(routePath.replace(/^\/+/, ''), `${siteUrl}/`).href;
}

function upsertMeta(
  html: string,
  attribute: 'name' | 'property',
  key: string,
  content: string,
): string {
  const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const matcher = new RegExp(
    `<meta\\s+${attribute}=["']${escapedKey}["'][^>]*\\/?>`,
    'i',
  );
  const tag = `<meta ${attribute}="${escapeHtml(key)}" content="${escapeHtml(content)}" />`;
  return matcher.test(html)
    ? html.replace(matcher, tag)
    : html.replace('</head>', `  ${tag}\n  </head>`);
}

function upsertTitle(html: string, title: string): string {
  const tag = `<title>${escapeHtml(title)}</title>`;
  return /<title>[\s\S]*?<\/title>/i.test(html)
    ? html.replace(/<title>[\s\S]*?<\/title>/i, tag)
    : html.replace('</head>', `  ${tag}\n  </head>`);
}

function upsertCanonical(html: string, url: string): string {
  const matcher = /<link\s+rel=["']canonical["'][^>]*\/?>/i;
  if (!url) return html.replace(matcher, '');
  const tag = `<link rel="canonical" href="${escapeHtml(url)}" />`;
  return matcher.test(html)
    ? html.replace(matcher, tag)
    : html.replace('</head>', `  ${tag}\n  </head>`);
}

function getPageVehicle(page: SeoPage) {
  if (!page.defaultVehicleId) return null;
  return SEED_VEHICLES.find((vehicle) => vehicle.id === page.defaultVehicleId) || null;
}

function renderPageHtml(template: string, page: SeoPage, siteUrl: string): string {
  const canonicalPath = page.canonicalPath || page.path;
  const canonicalUrl = siteUrl ? absoluteUrl(siteUrl, canonicalPath) : '';
  const vehicle = getPageVehicle(page);
  const imagePath = vehicle?.heroImage || page.image;
  const homeHeroPreload =
    /<link\s+rel=["']preload["'][^>]*hero-showroom-backdrop-640\.webp[^>]*\/?>/i;
  let html =
    page.path === '/'
      ? template
      : template.replace(homeHeroPreload, '');
  html = upsertTitle(html, page.title);
  html = upsertMeta(html, 'name', 'description', page.description);
  html = upsertMeta(
    html,
    'name',
    'robots',
    page.indexable ? 'index,follow' : 'noindex,nofollow',
  );
  html = upsertMeta(html, 'property', 'og:title', page.title);
  html = upsertMeta(html, 'property', 'og:description', page.description);
  html = upsertMeta(html, 'property', 'og:type', 'website');
  html = upsertMeta(html, 'property', 'og:site_name', SEO_SITE_NAME);
  html = upsertCanonical(html, canonicalUrl);

  if (siteUrl) {
    const imageUrl = absoluteUrl(siteUrl, imagePath);
    html = upsertMeta(html, 'property', 'og:url', canonicalUrl);
    html = upsertMeta(html, 'property', 'og:image', imageUrl);
    html = upsertMeta(html, 'property', 'og:image:alt', page.title);
    html = upsertMeta(html, 'name', 'twitter:card', 'summary_large_image');
    html = upsertMeta(html, 'name', 'twitter:title', page.title);
    html = upsertMeta(html, 'name', 'twitter:description', page.description);
    html = upsertMeta(html, 'name', 'twitter:image', imageUrl);

    const structuredData = buildStructuredData({
      page,
      settings: SEED_SETTINGS,
      vehicle,
      imagePath,
      siteUrl,
    });
    const jsonLd = `<script id="seo-structured-data" type="application/ld+json">${JSON.stringify(
      structuredData,
    ).replace(/</g, '\\u003c')}</script>`;
    html = html.replace('</head>', `  ${jsonLd}\n  </head>`);
  }

  return html;
}

async function writeRouteDocuments(template: string, siteUrl: string): Promise<void> {
  for (const page of SEO_PAGES) {
    const segments = page.path.split('/').filter(Boolean);
    const filePath = path.join(outputRoot, ...segments, 'index.html');
    await mkdir(path.dirname(filePath), { recursive: true });
    await writeFile(filePath, renderPageHtml(template, page, siteUrl), 'utf8');
  }
}

async function writeSitemap(siteUrl: string): Promise<void> {
  const canonicalPages = SEO_PAGES.filter(
    (page) =>
      page.indexable &&
      page.includeInSitemap &&
      (page.canonicalPath || page.path) === page.path,
  );
  const entries = siteUrl
    ? canonicalPages
        .map(
          (page) =>
            `  <url><loc>${escapeXml(absoluteUrl(siteUrl, page.path))}</loc></url>`,
        )
        .join('\n')
    : '';
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}${entries ? '\n' : ''}</urlset>\n`;
  await writeFile(path.join(outputRoot, 'sitemap.xml'), sitemap, 'utf8');
}

async function writeRobots(siteUrl: string): Promise<void> {
  const lines = ['User-agent: *', 'Allow: /'];
  if (siteUrl) {
    lines.push(`Sitemap: ${absoluteUrl(siteUrl, '/sitemap.xml')}`);
  }
  await writeFile(path.join(outputRoot, 'robots.txt'), `${lines.join('\n')}\n`, 'utf8');
}

async function main(): Promise<void> {
  const siteUrl = normalizeSiteUrl(configuredSiteUrl);
  const template = await readFile(path.join(outputRoot, 'index.html'), 'utf8');
  await writeRouteDocuments(template, siteUrl);
  await writeFile(path.join(outputRoot, '404.html'), template, 'utf8');
  await Promise.all([writeSitemap(siteUrl), writeRobots(siteUrl)]);
  if (!siteUrl) {
    console.warn(
      'VITE_SITE_URL is unset. Static canonical/OG image URLs and sitemap entries are omitted until the production site root is configured.',
    );
  }
}

void main().catch((error: unknown) => {
  console.error('SEO artifact generation failed:', error);
  process.exitCode = 1;
});
