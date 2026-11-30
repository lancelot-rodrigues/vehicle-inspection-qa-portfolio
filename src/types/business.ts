export interface Unit {
  readonly slug: string
  readonly city: string
  readonly address: {
    readonly street: string
    readonly neighborhood: string
    readonly state: string
    readonly postalCode: string
  }
  readonly cnpj: string
  readonly whatsappNumber: string
  readonly location: {
    readonly latitude: number
    readonly longitude: number
    readonly googleMapsId: string
  }
}

export interface OpeningHours {
  readonly day: string
  readonly hours: string
  readonly days: readonly string[]
  readonly opens: string | null
  readonly closes: string | null
}

type PriceDetails = {
  readonly amount: number
  readonly currency: 'BRL'
  readonly source: string
  readonly notes: string
}

export type ServicePrice = PriceDetails &
  (
    | {
        readonly kind: 'regulated'
        readonly year: number
        readonly paymentMethod: 'Pix'
      }
    | { readonly kind: 'starting-from' | 'fixed' }
  )

export interface Service {
  readonly slug: string
  readonly name: string
  readonly icon: 'shield' | 'car' | 'search'
  readonly summary?: string
  readonly description: string
  readonly purpose: string
  readonly scope: 'detran-sp' | 'independent'
  readonly commercial: ServicePrice
}
