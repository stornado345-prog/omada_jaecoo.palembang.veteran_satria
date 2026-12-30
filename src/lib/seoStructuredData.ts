import type { SiteSettings, Vehicle } from '../types/showroom';
import {
  getVehicleDisplayName,
  SEO_DEFAULT_IMAGE,
  type SeoPage,
} from './seoPages';
import { getAbsoluteAssetUrl, getAbsoluteSiteUrl, getSiteUrl } from './siteUrl';

const BUSINESS_NAME = 'OMODA JAECOO Veteran Palembang';

interface StructuredDataInput {
  page: SeoPage;
  settings: SiteSettings;
  vehicle?: Vehicle | null;
  imagePath?: string;
  siteUrl?: string;
}

function buildPostalAddress(address: string): Record<string, string> | undefined {
  const normalizedAddress = address.trim();
  if (!normalizedAddress) return undefined;

  const match = normalizedAddress.match(
    /^(.*),\s*(?:Kota\s+)?([^,]+),\s*([^,]+?)\s+(\d{5})$/i,
  );
  if (!match) {
    return {
      '@type': 'PostalAddress',
      streetAddress: normalizedAddress,
      addressCountry: 'ID',
    };
  }

  return {
    '@type': 'PostalAddress',
    streetAddress: match[1].trim(),
    addressLocality: match[2].trim(),
    addressRegion: match[3].trim(),
    postalCode: match[4],
    addressCountry: 'ID',
  };
}

export function buildStructuredData({
  page,
  settings,
  vehicle,
  imagePath,
  siteUrl: siteUrlOverride,
}: StructuredDataInput): Record<string, unknown> {
  const siteUrl = getSiteUrl(siteUrlOverride);
  const canonicalPath = page.canonicalPath || page.path;
  const pageUrl = getAbsoluteSiteUrl(canonicalPath, siteUrl);
  const homeUrl = getAbsoluteSiteUrl('/', siteUrl);
  const businessId = `${homeUrl}#business`;
  const personId = `${homeUrl}#person`;
  const websiteId = `${homeUrl}#website`;
  const breadcrumbId = `${pageUrl}#breadcrumb`;
  const graph: Record<string, unknown>[] = [
    {
      '@type': 'AutomotiveBusiness',
      '@id': businessId,
      name: BUSINESS_NAME,
      alternateName: settings.dealerName,
      url: homeUrl,
      image: getAbsoluteAssetUrl(SEO_DEFAULT_IMAGE, siteUrl),
      description: `${settings.dealerName} menyediakan informasi dan konsultasi kendaraan OMODA dan JAECOO di Palembang.`,
      telephone: settings.whatsappNumber
        ? `+${settings.whatsappNumber.replace(/\D/g, '')}`
        : undefined,
      address: buildPostalAddress(settings.address),
      areaServed: 'Palembang, Sumatera Selatan',
      brand: [
        { '@type': 'Brand', name: 'JAECOO' },
        { '@type': 'Brand', name: 'OMODA' },
      ],
    },
    {
      '@type': 'Person',
      '@id': personId,
      name: settings.consultantName,
      jobTitle: settings.consultantTitle,
      url: getAbsoluteSiteUrl('/satria-tornado/', siteUrl),
      areaServed: 'Palembang, Sumatera Selatan',
      telephone: settings.whatsappNumber
        ? `+${settings.whatsappNumber.replace(/\D/g, '')}`
        : undefined,
      image: settings.portraitUrl
        ? getAbsoluteAssetUrl(settings.portraitUrl, siteUrl)
        : undefined,
      worksFor: { '@id': businessId },
    },
    {
      '@type': 'WebSite',
      '@id': websiteId,
      name: 'Satria Tornado | OMODA & JAECOO Palembang',
      url: homeUrl,
      inLanguage: 'id-ID',
      publisher: { '@id': businessId },
    },
    {
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      name: page.title,
      description: page.description,
      url: pageUrl,
      inLanguage: 'id-ID',
      isPartOf: { '@id': websiteId },
      about: { '@id': businessId },
      publisher: { '@id': businessId },
      mentions: { '@id': personId },
      breadcrumb: { '@id': breadcrumbId },
      primaryImageOfPage: imagePath
        ? {
            '@type': 'ImageObject',
            url: getAbsoluteAssetUrl(imagePath, siteUrl),
          }
        : undefined,
    },
    {
      '@type': 'BreadcrumbList',
      '@id': breadcrumbId,
      itemListElement: page.breadcrumb.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.name,
        item: getAbsoluteSiteUrl(item.path, siteUrl),
      })),
    },
  ];

  if (vehicle) {
    graph.push({
      '@type': 'Product',
      '@id': `${pageUrl}#product`,
      name: getVehicleDisplayName(vehicle),
      description: vehicle.description,
      image: imagePath ? getAbsoluteAssetUrl(imagePath, siteUrl) : undefined,
      brand: { '@type': 'Brand', name: vehicle.brand },
      model: vehicle.model,
      url: pageUrl,
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}
