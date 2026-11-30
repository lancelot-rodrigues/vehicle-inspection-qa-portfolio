import type { Unit } from '../types/business'

export function unitPath(unit: Unit): string {
  return `/unidades/${unit.slug}`
}

export function whatsappUrl(unit: Unit): string {
  return `https://contact.example/whatsapp/${unit.whatsappNumber.replace(/\D/g, '')}`
}

export function googleMapsUrl(unit: Unit): string {
  const { latitude, longitude } = unit.location
  const params = new URLSearchParams({
    api: '1',
    query: `${latitude},${longitude}`,
  })
  return `https://maps.example/search/?${params}`
}
