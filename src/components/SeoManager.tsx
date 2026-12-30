import { useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import type { SeoPage } from '../lib/seoPages';
import type { SiteSettings, Vehicle } from '../types/showroom';
import {
  SEO_DEFAULT_IMAGE,
  SEO_SITE_NAME,
  findSeoPage,
  getVehicleDisplayName,
} from '../lib/seoPages';
import { getAbsoluteAssetUrl, getAbsoluteSiteUrl } from '../lib/siteUrl';
import { buildStructuredData } from '../lib/seoStructuredData';

interface SeoManagerProps {
  settings: SiteSettings;
  vehicle: Vehicle | null;
}

function upsertMeta(
  attribute: 'name' | 'property',
  key: string,
  content: string,
): void {
  let element = document.head.querySelector<HTMLMetaElement>(
    `meta[${attribute}="${key}"]`,
  );
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.content = content;
}

function upsertCanonical(href: string | undefined): void {
  let element = document.head.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]',
  );
  if (!href) {
    element?.remove();
    return;
  }
  if (!element) {
    element = document.createElement('link');
    element.rel = 'canonical';
    document.head.appendChild(element);
  }
  element.href = href;
}

function createDynamicProductPage(
  path: string,
  vehicle: Vehicle | null,
): SeoPage | undefined {
  if (!vehicle) return undefined;
  const normalizedPath = path.endsWith('/') ? path : `${path}/`;
  const productName = getVehicleDisplayName(vehicle);
  return {
    path: normalizedPath,
    route: 'detail',
    primary: false,
    title: `${productName} | Konsultasi Palembang`,
    description: `${vehicle.description} Konsultasi informasi kendaraan bersama Satria Tornado di Palembang.`,
    image: vehicle.heroImage || SEO_DEFAULT_IMAGE,
    indexable: false,
    includeInSitemap: false,
    breadcrumb: [
      { name: 'Beranda', path: '/' },
      { name: 'Katalog JAECOO Palembang', path: '/jaecoo-palembang/' },
      { name: productName, path: normalizedPath },
    ],
  };
}

export function SeoManager({ settings, vehicle }: SeoManagerProps) {
  const location = useLocation();
  const page = useMemo(
    () =>
      findSeoPage(location.pathname) ||
      createDynamicProductPage(location.pathname, vehicle),
    [location.pathname, vehicle],
  );

  useEffect(() => {
    if (!page) {
      document.title = `Halaman tidak ditemukan | ${SEO_SITE_NAME}`;
      upsertMeta('name', 'robots', 'noindex,nofollow');
      upsertCanonical(undefined);
      document.getElementById('seo-structured-data')?.remove();
      return;
    }

    const canonicalPath = page.canonicalPath || page.path;
    const canonicalUrl = getAbsoluteSiteUrl(canonicalPath);
    const imagePath =
      page.route === 'detail' && vehicle?.heroImage
        ? vehicle.heroImage
        : page.image || SEO_DEFAULT_IMAGE;
    const imageUrl = getAbsoluteAssetUrl(imagePath);
    const pageVehicle = page.route === 'detail' ? vehicle : null;

    document.title = page.title;
    upsertMeta('name', 'description', page.description);
    upsertMeta('name', 'robots', page.indexable ? 'index,follow' : 'noindex,nofollow');
    upsertMeta('property', 'og:title', page.title);
    upsertMeta('property', 'og:description', page.description);
    upsertMeta('property', 'og:type', 'website');
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:site_name', SEO_SITE_NAME);
    upsertMeta('property', 'og:image', imageUrl);
    upsertMeta('property', 'og:image:alt', page.title);
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', page.title);
    upsertMeta('name', 'twitter:description', page.description);
    upsertMeta('name', 'twitter:image', imageUrl);
    upsertCanonical(canonicalUrl);

    let script = document.getElementById(
      'seo-structured-data',
    ) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = 'seo-structured-data';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(
      buildStructuredData({
        page,
        settings,
        vehicle: pageVehicle,
        imagePath,
      }),
    ).replace(/</g, '\\u003c');
  }, [page, settings, vehicle, location.pathname]);

  return null;
}
