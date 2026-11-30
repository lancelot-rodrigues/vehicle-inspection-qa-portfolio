import type { ImageMetadata } from 'astro'
import northExterior from '../assets/unidades/vila-norte1.webp'
import northWaitingRoom from '../assets/unidades/vila-norte2.webp'
import northReception from '../assets/unidades/vila-norte3.webp'
import southExterior from '../assets/unidades/vila-sul1.webp'
import southWaitingRoom from '../assets/unidades/vila-sul2.webp'
import southReception from '../assets/unidades/vila-sul3-tratada.webp'

export interface UnitPhoto {
  src: ImageMetadata
  alt: string
  caption: string
  cardPosition?: string
}

export const unitPhotos: Partial<Record<string, readonly UnitPhoto[]>> = {
  'vila-norte': [
    {
      src: northExterior,
      alt: 'Fachada da unidade de Vila Norte em ilustração',
      caption: 'Fachada',
      cardPosition: '30% 48%',
    },
    {
      src: northWaitingRoom,
      alt: 'Sala de espera de Vila Norte em ilustração',
      caption: 'Sala de espera',
    },
    {
      src: northReception,
      alt: 'Guichês da recepção da unidade de Vila Norte',
      caption: 'Recepção',
    },
  ],
  'vila-sul': [
    {
      src: southExterior,
      alt: 'Entrada de veículos da unidade de Vila Sul em ilustração',
      caption: 'Entrada da unidade',
      cardPosition: 'right 25%',
    },
    {
      src: southWaitingRoom,
      alt: 'Sala de espera de Vila Sul em ilustração',
      caption: 'Sala de espera',
    },
    {
      src: southReception,
      alt: 'Área de atendimento de Vila Sul em ilustração',
      caption: 'Área de atendimento',
    },
  ],
}
