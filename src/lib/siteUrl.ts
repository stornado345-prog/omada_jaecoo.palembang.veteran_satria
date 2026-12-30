const viteEnv = import.meta.env;
const configuredSiteUrl = viteEnv?.VITE_SITE_URL?.trim();
const basePath = viteEnv?.BASE_URL || '/';

function normalizeSiteUrl(value: string): string {
  return value.replace(/\/+$/, '');
}

export function getSiteUrl(siteUrlOverride?: string): string {
  if (siteUrlOverride) {
    return normalizeSiteUrl(siteUrlOverride);
  }
  if (configuredSiteUrl) {
    return normalizeSiteUrl(configuredSiteUrl);
  }

  const baseUrl = basePath === '/' ? '' : `/${basePath.replace(/^\/+|\/+$/g, '')}`;
  return normalizeSiteUrl(`${window.location.origin}${baseUrl}`);
}

export function getAbsoluteSiteUrl(path: string, siteUrlOverride?: string): string {
  const siteUrl = getSiteUrl(siteUrlOverride);
  return new URL(path.replace(/^\/+/, ''), `${siteUrl}/`).href;
}

export function getAbsoluteAssetUrl(path: string, siteUrlOverride?: string): string {
  if (/^(https?:)?\/\//i.test(path)) {
    return path;
  }
  return getAbsoluteSiteUrl(path, siteUrlOverride);
}

export function getRouterBasename(): string {
  return basePath === '/' ? '/' : basePath.replace(/\/+$/, '');
}
