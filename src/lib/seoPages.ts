import seoConfig from '../data/seoPages.json';
import type { RouteView, Vehicle } from '../types/showroom';

const ROUTES: RouteView[] = [
  'home',
  'katalog',
  'detail',
  'compare',
  'promo',
  'simulasi',
  'galeri',
  'tentang',
  'kontak',
  'admin',
];

export interface SeoBreadcrumb {
  name: string;
  path: string;
}

export interface SeoPage {
  path: string;
  route: RouteView;
  primary: boolean;
  title: string;
  description: string;
  image: string;
  indexable: boolean;
  includeInSitemap: boolean;
  breadcrumb: SeoBreadcrumb[];
  canonicalPath?: string;
  defaultVehicleId?: string;
  vehicleIds?: string[];
}

export const SEO_SITE_NAME = seoConfig.siteName;
export const SEO_DEFAULT_IMAGE = seoConfig.defaultImage;

function parsePages(): SeoPage[] {
  return seoConfig.pages.map((candidate) => {
    if (!ROUTES.includes(candidate.route as RouteView)) {
      throw new Error(`Unknown SEO page route: ${candidate.route}`);
    }
    return { ...candidate, route: candidate.route as RouteView };
  });
}

export const SEO_PAGES = parsePages();

export function normalizeRoutePath(path: string): string {
  if (path === '/') return '/';
  const withoutTrailingSlashes = path.replace(/\/+$/, '');
  return `${withoutTrailingSlashes || ''}/`;
}

export function findSeoPage(path: string): SeoPage | undefined {
  const normalizedPath = normalizeRoutePath(path);
  return SEO_PAGES.find((page) => page.path === normalizedPath);
}

export function findSeoPageForRoute(
  route: RouteView,
  vehicleId?: string,
): SeoPage | undefined {
  if (route === 'detail') {
    return (
      SEO_PAGES.find(
        (page) => page.route === 'detail' && vehicleId && page.vehicleIds?.includes(vehicleId),
      ) || SEO_PAGES.find((page) => page.route === 'detail' && page.primary)
    );
  }
  return SEO_PAGES.find((page) => page.route === route && page.primary);
}

export interface ResolvedRoute {
  page?: SeoPage;
  route: RouteView;
  vehicleId?: string;
  notFound?: boolean;
}

export function resolveRoute(path: string, search: string): ResolvedRoute {
  const page = findSeoPage(path);
  if (page) {
    const requestedVariant = new URLSearchParams(search).get('variant');
    const vehicleId =
      page.route === 'detail'
        ? requestedVariant && page.vehicleIds?.includes(requestedVariant)
          ? requestedVariant
          : page.defaultVehicleId
        : undefined;
    return { page, route: page.route, vehicleId };
  }

  const dynamicDetail = normalizeRoutePath(path).match(/^\/kendaraan\/([a-zA-Z0-9_-]+)\/$/);
  if (dynamicDetail) {
    return { route: 'detail', vehicleId: dynamicDetail[1] };
  }

  return { route: 'home', notFound: true };
}

export function getPathForRoute(route: RouteView, vehicleId?: string): string {
  if (route === 'detail') {
    return getPathForVehicleId(vehicleId || '');
  }
  return findSeoPageForRoute(route)?.path || '/';
}

export function getPathForVehicle(vehicle: Vehicle): string {
  return getPathForVehicleId(vehicle.id);
}

export function getVehicleDisplayName(vehicle: Vehicle): string {
  const model = vehicle.model.trim();
  const brand = vehicle.brand.trim();
  const hasBrandPrefix = model.toLowerCase().startsWith(brand.toLowerCase());
  return `${hasBrandPrefix ? model : `${brand} ${model}`} ${vehicle.variant}`.trim();
}

function getPathForVehicleId(vehicleId: string): string {
  const page = SEO_PAGES.find(
    (candidate) =>
      candidate.route === 'detail' && candidate.vehicleIds?.includes(vehicleId),
  );
  if (!page) {
    return `/kendaraan/${encodeURIComponent(vehicleId)}/`;
  }
  if (vehicleId === page.defaultVehicleId) {
    return page.path;
  }
  return `${page.path}?variant=${encodeURIComponent(vehicleId)}`;
}
