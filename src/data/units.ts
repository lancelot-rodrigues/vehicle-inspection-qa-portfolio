import type { OpeningHours, Unit } from '../types/business'

export const units = [
  {
    slug: 'vila-norte',
    city: 'Vila Norte',
    address: {
      street: 'Rua Modelo, 100',
      neighborhood: 'Bairro Norte',
      state: 'SP',
      postalCode: '00000-001',
    },
    cnpj: '00.000.000/0000-01',
    whatsappNumber: '+00 00 00000-0001',
    location: {
      latitude: 0.125,
      longitude: 0.25,
      googleMapsId: 'fixture-north',
    },
  },
  {
    slug: 'vila-sul',
    city: 'Vila Sul',
    address: {
      street: 'Avenida Modelo, 200',
      neighborhood: 'Bairro Sul',
      state: 'SP',
      postalCode: '00000-002',
    },
    cnpj: '00.000.000/0000-02',
    whatsappNumber: '+00 00 00000-0002',
    location: {
      latitude: 0.375,
      longitude: 0.5,
      googleMapsId: 'fixture-south',
    },
  },
] as const satisfies readonly Unit[]

export const openingHours: readonly OpeningHours[] = [
  {
    day: 'Segunda a sexta-feira',
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    opens: '08:30',
    closes: '17:30',
  },
  { day: 'Sábado', days: ['Saturday'], opens: '09:00', closes: '13:00' },
  { day: 'Domingo', days: ['Sunday'], opens: null, closes: null },
].map((period) => ({
  ...period,
  hours:
    period.opens && period.closes
      ? `${period.opens.replace(':', 'h')} às ${period.closes.replace(':', 'h')}`
      : 'Fechado',
}))
