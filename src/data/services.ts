import type { Service } from '../types/business'
import { detranPaymentGuide, safetyInspection } from './safety-inspection'

const commercialSource =
  'Valores ilustrativos para os dois cenários do portfólio.'

export const services = [
  {
    slug: 'vistoria-de-seguranca-veicular',
    name: 'Vistoria de Segurança Veicular',
    icon: 'shield',
    scope: 'detran-sp',
    summary:
      'Para transferência, regularização, segunda via e veículos de outros estados, conforme as exigências aplicáveis.',
    description:
      'Contempla procedimentos de vistoria para transferência, regularização, segunda via e veículos de outros estados, conforme as exigências aplicáveis ao caso.',
    purpose: 'Atender às exigências de vistoria aplicáveis ao seu caso.',
    commercial: {
      kind: 'regulated',
      amount: 211.31,
      currency: 'BRL',
      year: 2026,
      paymentMethod: safetyInspection.paymentMethod,
      source: detranPaymentGuide,
      notes: 'Pagamento antecipado pelo portal oficial do Detran-SP.',
    },
  },
  {
    slug: 'vistoria-cautelar',
    name: 'Vistoria Cautelar',
    icon: 'car',
    scope: 'independent',
    description:
      'Auxilia na identificação de possíveis irregularidades e fornece informações relevantes para a compra e venda de veículos.',
    purpose:
      'Apoiar a avaliação do veículo em uma negociação de compra ou venda.',
    commercial: {
      kind: 'starting-from',
      amount: 350,
      currency: 'BRL',
      source: commercialSource,
      notes:
        'O valor varia conforme o veículo. Consulte a unidade para confirmar o orçamento.',
    },
  },
  {
    slug: 'pesquisa-veicular',
    name: 'Pesquisa Veicular',
    icon: 'search',
    scope: 'independent',
    description:
      'Consulta ao histórico veicular para auxiliar o consumidor na tomada de decisões.',
    purpose: 'Conhecer o histórico do veículo antes de tomar uma decisão.',
    commercial: {
      kind: 'fixed',
      amount: 100,
      currency: 'BRL',
      source: commercialSource,
      notes: 'Valor da pesquisa completa do veículo.',
    },
  },
] as const satisfies readonly Service[]
