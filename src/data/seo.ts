import { company } from './company'
import { units } from './units'
import { unitPath } from '../utils/unit-links'

const brand = company.name
const pages: Record<string, { title: string; description: string }> = {
  '/': {
    title: `${brand} | Vila Norte e Vila Sul`,
    description:
      'Vistoria de Segurança Veicular, Vistoria Cautelar e Pesquisa Veicular na Grande São Paulo. Conheça as unidades da Via Exemplo em Vila Norte e Vila Sul.',
  },
  '/servicos': {
    title: `Serviços de vistoria e pesquisa veicular | ${brand}`,
    description:
      'Consulte valores, documentos e pagamento da Vistoria de Segurança Veicular pelo Detran-SP. Veja também os preços da Vistoria Cautelar e da Pesquisa Veicular.',
  },
  '/sobre': {
    title: `Sobre a Via Exemplo | Vistoria veicular na Grande São Paulo`,
    description:
      'Conheça a história da Via Exemplo Vistoria Veicular, fundada na Grande São Paulo e presente em Vila Norte e Vila Sul.',
  },
  '/unidades': {
    title: `Unidades em Vila Norte e Vila Sul | ${brand}`,
    description:
      'Confira os endereços, horários e canais de WhatsApp de Vila Norte e Vila Sul para escolher sua unidade de vistoria veicular.',
  },
  '/duvidas-frequentes': {
    title: `Dúvidas sobre vistoria veicular | ${brand}`,
    description:
      'Tire dúvidas sobre os documentos para vistoria, pagamento pelo Detran-SP, token, preços e atendimento em Vila Norte e Vila Sul.',
  },
  '/contato': {
    title: `Contato e WhatsApp em Vila Norte e Vila Sul | ${brand}`,
    description:
      'Fale com a Via Exemplo Vistoria Veicular pelo WhatsApp da unidade de Vila Norte ou Vila Sul. Consulte horários, endereços e como chegar.',
  },
}

for (const unit of units) {
  pages[unitPath(unit)] = {
    title: `Vistoria veicular em ${unit.city} | ${brand}`,
    description: `Conheça a unidade da Via Exemplo em ${unit.city}, na ${unit.address.street}. Consulte Vistoria Cautelar, Vistoria de Segurança Veicular, Pesquisa Veicular, horários e WhatsApp.`,
  }
}

export const indexablePaths = Object.keys(pages)

export function pageSeo(path: string) {
  return pages[path]
}

export function canIndex(site?: URL) {
  return Boolean(site && import.meta.env.PUBLIC_SITE_INDEXABLE === 'true')
}

export function absolutePageUrl(site: URL, path: string) {
  return new URL(path === '/' ? '/' : `${path}/`, site).href
}
