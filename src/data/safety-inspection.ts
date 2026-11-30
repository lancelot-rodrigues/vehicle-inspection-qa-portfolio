export const detranPaymentGuide = 'https://inspecao.example/orientacao'

const paymentAnchor = 'pagamento-vistoria-seguranca'
const preparationAnchor = 'preparar-veiculo'
const paymentMethod = 'Pix'
const companyStartDate = '2026-12-01'

export const safetyInspection = {
  paymentAnchor,
  preparationAnchor,
  paymentMethod,
  paymentPath: `/servicos#${paymentAnchor}`,
  preparationPath: `/servicos#${preparationAnchor}`,
  notice: {
    enabled: true,
    startsOn: companyStartDate,
    dateLabel: companyStartDate.split('-').reverse().join('/'),
  },
  documents: [
    'Documento de licenciamento do veículo (CRLV), impresso ou digital.',
    'Carteira Nacional de Habilitação (CNH) do condutor.',
    'Token da vistoria, emitido após o pagamento pelo portal oficial do Detran-SP.',
  ],
  tokenDescription:
    'O token é o código de autorização da vistoria que o Detran-SP libera após confirmar o pagamento.',
  tokenPresentation:
    'Apresente o token no celular. Você também pode levar uma cópia impressa como apoio ou encaminhar o código ao WhatsApp da unidade. Tenha a versão digital à mão.',
  steps: [
    'Abra a orientação oficial do Detran-SP e siga o acesso ao serviço indicado na página.',
    'Selecione a modalidade de vistoria adequada ao seu caso.',
    'No portal oficial, informe a placa e o RENAVAM e confira os dados do veículo.',
    `Confira o valor e pague via ${paymentMethod} pelo canal oficial do Detran-SP.`,
    'Aguarde a confirmação do pagamento e obtenha o token.',
  ],
  securityGuidance:
    'Faça o pagamento regulamentado somente pelos canais oficiais do Detran-SP.',
  preparation: [
    {
      title: 'Iluminação',
      description:
        'Faróis, lanternas, setas, luzes de freio e de ré, conforme o veículo.',
    },
    {
      title: 'Motor',
      description: 'Registro do compartimento com o motor em funcionamento.',
    },
    { title: 'Painel', description: 'Instrumentos como o velocímetro.' },
    { title: 'Cintos de segurança', description: 'Funcionamento dos cintos.' },
    {
      title: 'Para-brisa',
      description: 'Condições do vidro e funcionamento dos limpadores.',
    },
    {
      title: 'Pneus e TWI',
      description:
        'Banda de rodagem e indicadores de desgaste dos pneus (TWI).',
    },
    {
      title: 'Equipamentos obrigatórios',
      description: 'Triângulo, chave de roda e macaco, quando aplicáveis.',
    },
    {
      title: 'Retrovisores',
      description:
        'Condições dos espelhos internos e externos, conforme o veículo.',
    },
    {
      title: 'Para-choques',
      description:
        'Condições dos para-choques dianteiro e traseiro, conforme o veículo.',
    },
  ],
  records:
    'A equipe registra fotos e dois vídeos do veículo durante o procedimento.',
} as const
