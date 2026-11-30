import { expect, test, type Locator, type Page } from '@playwright/test'

const navigation = [
  { label: 'Serviços', path: '/servicos' },
  { label: 'Unidades', path: '/unidades' },
  { label: 'Sobre a Via Exemplo', path: '/sobre' },
  { label: 'Dúvidas frequentes', path: '/duvidas-frequentes' },
  { label: 'Contato', path: '/contato' },
]

const expectedUnits = [
  {
    city: 'Vila Norte',
    slug: 'vila-norte',
    street: 'Rua Modelo, 100',
    neighborhood: 'Bairro Norte',
    cnpj: '00.000.000/0000-01',
    number: '+00 00 00000-0001',
    whatsapp: 'https://contact.example/whatsapp/0000000000001',
    mapQuery: '0.125,0.25',
    photoCaptions: ['Fachada', 'Sala de espera', 'Recepção'],
  },
  {
    city: 'Vila Sul',
    slug: 'vila-sul',
    street: 'Avenida Modelo, 200',
    neighborhood: 'Bairro Sul',
    cnpj: '00.000.000/0000-02',
    number: '+00 00 00000-0002',
    whatsapp: 'https://contact.example/whatsapp/0000000000002',
    mapQuery: '0.375,0.5',
    photoCaptions: [
      'Entrada da unidade',
      'Sala de espera',
      'Área de atendimento',
    ],
  },
]

async function expectOpeningHours(page: Page | Locator) {
  const hours = page.getByRole('region', { name: 'Horário de funcionamento' })
  await expect(hours.getByRole('term')).toHaveText([
    'Segunda a sexta-feira',
    'Sábado',
    'Domingo',
  ])
  await expect(hours.getByRole('definition')).toHaveText([
    '08h30 às 17h30',
    '09h00 às 13h00',
    'Fechado',
  ])
}

async function expectLoadedPhoto(photo: Locator, filename: string) {
  await photo.scrollIntoViewIfNeeded()
  await expect
    .poll(() =>
      photo.evaluate((element: HTMLImageElement) =>
        element.naturalWidth > 0 ? new URL(element.currentSrc).pathname : '',
      ),
    )
    .toContain(`/${filename}.`)
}

test('carrega a página inicial em português brasileiro', async ({ page }) => {
  const response = await page.goto('/')
  expect(response?.status()).toBe(200)
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
  await expect(page).toHaveTitle(
    'Via Exemplo Vistoria Veicular | Vila Norte e Vila Sul',
  )
  await expect(
    page.getByRole('heading', { level: 1, name: 'Segurança em cada detalhe.' }),
  ).toBeVisible()
})

test('apresenta serviços, unidades, horários e ações de contato na home', async ({
  page,
}) => {
  await page.goto('/')

  const catalog = page.getByRole('region', { name: 'Nossos serviços' })
  await expect(catalog.getByRole('heading', { level: 3 })).toHaveText([
    'Vistoria de Segurança Veicular',
    'Vistoria Cautelar',
    'Pesquisa Veicular',
  ])
  await expect(catalog).not.toContainText(/Detran/i)
  await expect(
    page.getByRole('link', { name: 'Conheça nossos serviços' }),
  ).toHaveAttribute('href', '/servicos')

  const unitSection = page.getByRole('region', {
    name: 'Encontre a Via Exemplo mais perto de você.',
  })
  for (const unit of expectedUnits) {
    const card = unitSection.getByRole('article').filter({
      has: page.getByRole('heading', { name: unit.city, exact: true }),
    })
    await expectLoadedPhoto(
      card.getByRole('img', { name: new RegExp(unit.city) }),
      `${unit.slug}1`,
    )
    await expect(
      unitSection.getByRole('link', { name: unit.city, exact: true }),
    ).toHaveAttribute('href', `/unidades/${unit.slug}`)
    await expect(
      unitSection.getByRole('link', {
        name: `WhatsApp ${unit.number} — ${unit.city}`,
      }),
    ).toHaveAttribute('href', unit.whatsapp)
    await expect(
      unitSection.getByRole('link', {
        name: `Ver no Google Maps — ${unit.city}`,
      }),
    ).toHaveAttribute(
      'href',
      `https://maps.example/search/?api=1&query=${encodeURIComponent(unit.mapQuery)}`,
    )
  }
  await expectOpeningHours(page)
})

test('alinha as descrições dos três cartões de serviços no desktop', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1536, height: 900 })
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
  const cards = page.getByRole('region', { name: 'Nossos serviços' })
  const descriptions = cards.locator('.home-service-description')
  await expect(descriptions).toHaveCount(3)
  const positions = await page.evaluate(() =>
    [
      ...document.querySelectorAll<HTMLElement>('.home-service-description'),
    ].map(
      (element) =>
        element.offsetTop +
        (element.closest<HTMLElement>('.home-service-card')?.offsetTop ?? 0),
    ),
  )
  expect(new Set(positions).size).toBe(1)
})

test('abre o serviço escolhido ao clicar no cartão da home', async ({
  page,
}) => {
  const destinations = [
    ['Vistoria de Segurança Veicular', 'vistoria-de-seguranca-veicular'],
    ['Vistoria Cautelar', 'vistoria-cautelar'],
    ['Pesquisa Veicular', 'pesquisa-veicular'],
  ]

  for (const [name, slug] of destinations) {
    await page.goto('/')
    const card = page.getByRole('listitem').filter({
      has: page.getByRole('link', { name, exact: true }),
    })
    await card.click({ position: { x: 10, y: 10 } })
    await expect(page).toHaveURL(new RegExp(`/servicos/?#${slug}$`))
    const destination = page.locator(`#${slug}`)
    await expect(
      destination.getByRole('heading', { name, exact: true }),
    ).toBeVisible()
    await expect(destination).toBeFocused()
    await expect(destination).toHaveCSS('outline-color', 'rgb(78, 136, 182)')
  }
})

test('abre os destinos externos em outra aba', async ({ page, context }) => {
  await context.route(
    /^https:\/\/(?:contact|maps|social)\.example\//,
    (route) => route.fulfill({ body: 'Destino externo' }),
  )
  await page.goto('/')
  const original = page.url()
  for (const name of [
    /WhatsApp .*Vila Norte/,
    'Ver no Google Maps — Vila Norte',
    'Facebook',
    'Instagram',
  ]) {
    const link = page.getByRole('link', { name })
    const [tab] = await Promise.all([page.waitForEvent('popup'), link.click()])
    await expect(tab).toHaveURL((await link.getAttribute('href'))!)
    await expect(page).toHaveURL(original)
    await tab.close()
  }

  for (const path of [
    '/contato',
    '/unidades/vila-norte',
    '/unidades/vila-sul',
  ]) {
    await page.goto(path)
    const links = page.locator('a[href^="https://"]')
    expect(await links.count()).toBeGreaterThan(0)
    for (const link of await links.all()) {
      await expect(link).toHaveAttribute('target', '_blank')
      await expect(link).toHaveAttribute('rel', 'noopener')
    }
  }
})

for (const { label, path } of navigation) {
  test(`abre a rota ${path} pelo menu`, async ({ page }) => {
    await page.goto('/')
    const link = page
      .getByRole('navigation', { name: 'Navegação principal' })
      .getByRole('link', { name: label })
    const [response] = await Promise.all([
      page.waitForResponse(
        (candidate) =>
          candidate.request().isNavigationRequest() &&
          new URL(candidate.url()).pathname.replace(/\/$/, '') === path &&
          candidate.status() === 200,
      ),
      link.click(),
    ])
    expect(response.status()).toBe(200)
    await expect(
      page.getByRole('heading', { level: 1, name: label }),
    ).toBeVisible()
    await expect(link).toHaveAttribute('aria-current', 'page')
  })
}

for (const unit of expectedUnits) {
  test(`exibe os dados de ${unit.city} e aponta para o contato correto`, async ({
    page,
  }) => {
    await page.goto('/unidades')
    await expect(
      page.getByRole('main').getByRole('heading', { level: 2 }),
    ).toHaveText(['Vila Norte', 'Vila Sul'])
    const unitCard = page
      .getByRole('main')
      .getByRole('listitem')
      .filter({
        has: page.getByRole('heading', {
          level: 2,
          name: unit.city,
          exact: true,
        }),
      })
    await expectLoadedPhoto(unitCard.getByRole('img'), `${unit.slug}1`)
    await expect(
      unitCard.getByText(unit.street, { exact: false }),
    ).toBeVisible()
    await expectOpeningHours(unitCard)
    await expect(
      unitCard.getByRole('link', {
        name: `WhatsApp ${unit.number} — ${unit.city}`,
      }),
    ).toHaveAttribute('href', unit.whatsapp)
    await expect(
      unitCard.getByRole('link', { name: `Ver no Google Maps — ${unit.city}` }),
    ).toHaveAttribute(
      'href',
      `https://maps.example/search/?api=1&query=${encodeURIComponent(unit.mapQuery)}`,
    )
    await page.getByRole('link', { name: unit.city, exact: true }).click()
    await expect(page).toHaveURL(new RegExp(`/unidades/${unit.slug}/?$`))
    await expect(
      page.getByRole('heading', { level: 1, name: `Unidade ${unit.city}` }),
    ).toBeVisible()
    await expect(page.getByText(unit.street, { exact: false })).toBeVisible()
    await expect(
      page.getByText(unit.neighborhood, { exact: false }),
    ).toBeVisible()
    await expect(page.getByText(`CNPJ ${unit.cnpj}`)).toBeVisible()
    const whatsappLink = page.getByRole('link', {
      name: `WhatsApp ${unit.number} — ${unit.city}`,
    })
    await expect(whatsappLink).toHaveAttribute('href', unit.whatsapp)
    await expect(
      page.getByRole('link', { name: `Ver no Google Maps — ${unit.city}` }),
    ).toHaveAttribute(
      'href',
      `https://maps.example/search/?api=1&query=${encodeURIComponent(unit.mapQuery)}`,
    )
    await expectOpeningHours(page)

    const gallery = page.getByRole('region', { name: 'Fotos da unidade' })
    await expect(gallery.locator('figcaption')).toHaveText(unit.photoCaptions)
    const photos = gallery.getByRole('img', { name: new RegExp(unit.city) })
    await expect(photos).toHaveCount(3)
    for (const [index, photo] of (await photos.all()).entries()) {
      const filename =
        unit.slug === 'vila-sul' && index === 2
          ? 'vila-sul3-tratada'
          : unit.slug + (index + 1)
      await expectLoadedPhoto(photo, filename)
    }
    const services = page.getByRole('region', {
      name: 'Serviços disponíveis nesta unidade',
    })
    await expect(services.getByRole('heading', { level: 3 })).toHaveText([
      'Vistoria de Segurança Veicular',
      'Vistoria Cautelar',
      'Pesquisa Veicular',
    ])
    await expect(
      services.getByRole('link', { name: 'Vistoria de Segurança Veicular' }),
    ).toHaveAttribute('href', '/servicos#vistoria-de-seguranca-veicular')
    await expect(
      services.getByRole('link', { name: 'Vistoria Cautelar' }),
    ).toHaveAttribute('href', '/servicos#vistoria-cautelar')
    await expect(
      services.getByRole('link', { name: 'Pesquisa Veicular' }),
    ).toHaveAttribute('href', '/servicos#pesquisa-veicular')
    await services.getByRole('link', { name: 'Vistoria Cautelar' }).click()
    await expect(page).toHaveURL(/\/servicos\/?#vistoria-cautelar$/)
    const destination = page.locator('#vistoria-cautelar')
    await expect(destination).toBeFocused()
    await expect(destination).toHaveCSS('outline-color', 'rgb(78, 136, 182)')
    await page.keyboard.press('Tab')
    await expect(
      destination.getByRole('link', { name: /Atendimento pelo WhatsApp/ }),
    ).toBeFocused()
    await page.goBack()
    await page.getByRole('link', { name: 'Voltar para unidades' }).click()
    await expect(page).toHaveURL(/\/unidades\/?$/)
  })
}

test('permite escolher a unidade ao iniciar contato pelo WhatsApp', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 768 })
  await page.goto('/')
  const navigation = page.getByRole('navigation', {
    name: 'Navegação principal',
  })
  const whatsapp = navigation.getByRole('link', {
    name: 'WhatsApp',
    exact: true,
  })
  await expect(
    navigation.getByRole('link', { name: 'Facebook' }),
  ).toBeInViewport()
  await expect(whatsapp).toBeInViewport()
  await expect(
    navigation.getByRole('link', { name: 'Instagram' }),
  ).toBeInViewport()
  await whatsapp.click()
  await expect(page).toHaveURL(/\/contato\/?#whatsapp$/)

  await page.goto('/')
  await page
    .getByRole('link', { name: 'Fale pelo WhatsApp', exact: true })
    .click()
  await expect(page).toHaveURL(/\/contato\/?#whatsapp$/)
  const choices = page.getByRole('region', { name: 'Escolha uma unidade' })
  await expect(choices.getByRole('heading', { level: 3 })).toHaveText([
    'Vila Norte',
    'Vila Sul',
  ])
  for (const unit of expectedUnits) {
    await expect(
      choices.getByRole('link', {
        name: `WhatsApp ${unit.number} — ${unit.city}`,
      }),
    ).toHaveAttribute('href', unit.whatsapp)
    await expect(choices.getByText(unit.street, { exact: false })).toBeVisible()
    await expect(
      choices.getByRole('link', { name: `Ver no Google Maps — ${unit.city}` }),
    ).toHaveAttribute(
      'href',
      `https://maps.example/search/?api=1&query=${encodeURIComponent(unit.mapQuery)}`,
    )
  }
  await expect(
    page
      .getByRole('main')
      .getByRole('link', { name: 'Página oficial da Via Exemplo' }),
  ).toHaveAttribute('href', 'https://social.example/facebook')
  await expect(
    page.getByRole('region', { name: 'Instagram' }).getByRole('link', {
      name: 'Ver perfil',
    }),
  ).toHaveAttribute('href', 'https://social.example/instagram')
  await expectOpeningHours(page)
})

test('exibe o catálogo com finalidade, atendimento e distinção institucional em texto', async ({
  page,
}) => {
  await page.goto('/servicos')
  const main = page.getByRole('main')
  const catalog = main.locator('.site-service-grid')
  await expect(catalog.getByRole('heading', { level: 2 })).toHaveText([
    'Vistoria de Segurança Veicular',
    'Vistoria Cautelar',
    'Pesquisa Veicular',
  ])
  const linked = main
    .getByRole('listitem')
    .filter({ hasText: 'vinculado ao Detran-SP' })
  await expect(linked.getByRole('heading')).toHaveText(
    'Vistoria de Segurança Veicular',
  )
  await expect(
    main.getByText(/É um serviço complementar e independente/),
  ).toHaveCount(2)
  await expect(main.getByText('Finalidade', { exact: true })).toHaveCount(3)
  const actions = main.getByRole('link', {
    name: /Atendimento pelo WhatsApp sobre/,
  })
  await expect(actions).toHaveCount(3)
  for (const action of await actions.all()) {
    await expect(action).toHaveAttribute('href', '/contato#whatsapp')
  }
})

test('serve a página personalizada com HTTP 404 e oferece retorno ao início', async ({
  page,
}) => {
  const response = await page.goto('/rota-inexistente')
  expect(response?.status()).toBe(404)
  await expect(
    page.getByRole('heading', { level: 1, name: 'Página não encontrada' }),
  ).toBeVisible()
  await page.getByRole('link', { name: 'Voltar ao início' }).click()
  await expect(page).toHaveURL('/')
  await expect(
    page.getByRole('heading', { level: 1, name: 'Segurança em cada detalhe.' }),
  ).toBeVisible()
})
