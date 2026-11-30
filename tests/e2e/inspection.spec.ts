import { expect, test } from '@playwright/test'

const officialGuide = 'https://inspecao.example/orientacao'

test('o menu desktop fica em uma linha com as fontes carregadas', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1350, height: 900 })
  await page.goto('/servicos')
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
  const desktopMenu = page.locator('.site-nav > .site-nav-links')
  await expect(desktopMenu).toBeVisible()
  expect(await desktopMenu.evaluate((menu) => menu.clientHeight)).toBe(44)
})

test('o aviso da home leva às seis etapas de pagamento oficial', async ({
  page,
}) => {
  await page.goto('/')
  const notice = page.getByRole('complementary', {
    name: 'Pagamento da Vistoria de Segurança Veicular',
  })
  await expect(notice.locator('time')).toHaveAttribute('datetime', '2026-12-01')
  await expect(notice).toContainText('01/12/2026')
  await expect(page.getByRole('main')).not.toContainText(/R\$\s*\d/)
  await notice
    .getByRole('link', { name: 'Ver instruções de pagamento' })
    .press('Enter')
  await expect(page).toHaveURL(/\/servicos\/?#pagamento-vistoria-seguranca$/)
  const payment = page.getByRole('region', {
    name: 'Como pagar e obter o token',
  })
  await expect(payment.getByRole('listitem')).toHaveText([
    /orientação oficial do Detran-SP/,
    /modalidade de vistoria/,
    /placa e o RENAVAM/,
    /Pix.*Detran-SP/,
    /confirmação do pagamento.*token/,
    /token no celular.*cópia impressa.*WhatsApp da unidade/,
  ])
  await expect(payment).toContainText(
    'somente pelos canais oficiais do Detran-SP',
  )
  const officialLink = payment.getByRole('link', {
    name: 'Consultar o serviço oficial do Detran-SP',
  })
  await expect(officialLink).toHaveAttribute('href', officialGuide)
  await expect(officialLink).toHaveAttribute('target', '_blank')
})

test('preços, documentos e preparação da vistoria são coerentes entre catálogo e FAQ', async ({
  page,
}) => {
  const expected = [
    {
      slug: 'vistoria-de-seguranca-veicular',
      name: 'Vistoria de Segurança Veicular',
      amount: 'R$ 211,31',
      condition: 'Valor regulamentado pelo Detran-SP · 2026',
      notes: /pagamento antecipado.*Detran-SP.*Pix/i,
    },
    {
      slug: 'vistoria-cautelar',
      name: 'Vistoria Cautelar',
      amount: 'R$ 350,00',
      condition: 'A partir de',
      notes: /varia conforme o veículo.*orçamento/i,
    },
    {
      slug: 'pesquisa-veicular',
      name: 'Pesquisa Veicular',
      amount: 'R$ 100,00',
      condition: 'Preço fixo',
      notes: /pesquisa completa/i,
    },
  ]
  await page.goto('/servicos')
  const catalogPrices: string[][] = []
  for (const { slug, amount, condition, notes } of expected) {
    const card = page.locator('#' + slug)
    const price = card.locator('.service-price')
    await expect(price.getByText(amount, { exact: true })).toBeVisible()
    await expect(price.getByText(condition, { exact: true })).toBeVisible()
    await expect(price).toContainText(notes)
    if (slug !== 'vistoria-de-seguranca-veicular') {
      await expect(card).not.toContainText(/Detran-SP|Pix|CRLV|CNH|token/i)
    }
    catalogPrices.push(await price.locator('p').allTextContents())
  }
  const documents = page.getByRole('region', { name: 'Documentos necessários' })
  const documentList = await documents.getByRole('listitem').allTextContents()
  expect(documentList).toHaveLength(3)
  const preparation = page.locator('#preparar-veiculo')
  expect(await preparation.locator('h3').textContent()).toBe(
    'Prepare seu veículo para a vistoria',
  )
  expect(await preparation.locator('h4').allTextContents()).toEqual([
    'Iluminação',
    'Motor',
    'Painel',
    'Cintos de segurança',
    'Para-brisa',
    'Pneus e TWI',
    'Equipamentos obrigatórios',
    'Retrovisores',
    'Para-choques',
  ])
  const preparationText = await preparation.textContent()
  expect(preparationText).toContain('fotos e dois vídeos')
  expect(preparationText).toContain('exemplos de itens')

  await page.goto('/duvidas-frequentes')
  const faqDocuments = page
    .locator('main details')
    .filter({ hasText: 'Quais documentos preciso levar' })
  await faqDocuments.locator('summary').click()
  await expect(faqDocuments.getByRole('listitem')).toHaveText(documentList)
  for (const [index, { name }] of expected.entries()) {
    const answer = page
      .locator('main details')
      .filter({ hasText: 'Quanto custa a ' + name + '?' })
    await answer.locator('summary').click()
    await expect(answer.locator('.service-price p')).toHaveText(
      catalogPrices[index],
    )
  }
  const token = page
    .locator('main details')
    .filter({ hasText: 'Posso enviar o token' })
  await token.locator('summary').click()
  await expect(token).toContainText('WhatsApp da unidade')
  await expect(
    token.getByRole('link', { name: 'Escolha a unidade' }),
  ).toHaveAttribute('href', '/contato#whatsapp')
})
