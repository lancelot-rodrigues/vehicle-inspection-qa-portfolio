import { googleMapsUrl, unitPath } from '../utils/unit-links'
import { company } from './company'
import { absolutePageUrl } from './seo'
import { openingHours, units } from './units'

export function structuredData(path: string, site: URL | undefined) {
  const unit = units.find((candidate) => unitPath(candidate) === path)
  if (path !== '/' && !unit) return undefined

  const brandId = site ? new URL('#organizacao', site).href : undefined
  const organization = {
    '@type': 'Organization',
    '@id': brandId,
    name: company.name,
    url: site?.href,
    sameAs: [company.facebookUrl, company.instagramUrl],
  }
  const website = site &&
    path === '/' && {
      '@type': 'WebSite',
      '@id': new URL('#site', site).href,
      url: site.href,
      name: company.name,
      inLanguage: 'pt-BR',
      publisher: { '@id': brandId },
    }
  const location = unit && {
    '@type': 'LocalBusiness',
    '@id': site ? `${absolutePageUrl(site, path)}#unidade` : undefined,
    name: `${company.name} — Unidade ${unit.city}`,
    url: site ? absolutePageUrl(site, path) : undefined,
    telephone: unit.whatsappNumber.replace(/[^\d+]/g, ''),
    taxID: unit.cnpj,
    address: {
      '@type': 'PostalAddress',
      streetAddress: `${unit.address.street}, ${unit.address.neighborhood}`,
      addressLocality: unit.city,
      addressRegion: unit.address.state,
      postalCode: unit.address.postalCode,
      addressCountry: 'BR',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: unit.location.latitude,
      longitude: unit.location.longitude,
    },
    hasMap: googleMapsUrl(unit),
    openingHoursSpecification: openingHours.flatMap(
      ({ days, opens, closes }) =>
        opens && closes
          ? [
              {
                '@type': 'OpeningHoursSpecification',
                dayOfWeek: days,
                opens,
                closes,
              },
            ]
          : [],
    ),
    parentOrganization: brandId
      ? { '@id': brandId }
      : { '@type': 'Organization', name: company.name },
  }

  return {
    '@context': 'https://schema.org',
    '@graph': [organization, website, location].filter(Boolean),
  }
}
