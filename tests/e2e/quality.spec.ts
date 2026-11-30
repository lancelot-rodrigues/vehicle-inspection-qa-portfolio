import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import process from 'node:process'

const routes = [
  '/',
  '/servicos',
  '/sobre',
  '/unidades',
  '/unidades/vila-norte',
  '/unidades/vila-sul',
  '/duvidas-frequentes',
  '/contato',
]
const levelAA = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

test.describe('links para as unidades sem JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('abre as duas unidades pelo nome e pela foto com mouse e teclado', async ({
    page,
  }) => {
    const units = page.getByRole('region', {
      name: 'Encontre a Via Exemplo mais perto de você.',
    })
    for (const [city, slug] of [
      ['Vila Norte', 'vila-norte'],
      ['Vila Sul', 'vila-sul'],
    ]) {
      for (const name of [city, 'Foto da unidade de ' + city]) {
        const link = units.getByRole('link', { name, exact: true })
        const destination = new RegExp('/unidades/' + slug + '/?$')
        await page.goto('/')
        await link.click()
        await expect(page).toHaveURL(destination)
        await page.goto('/')
        await link.focus()
        await expect(link).toBeFocused()
        await page.keyboard.press('Enter')
        await expect(page).toHaveURL(destination)
      }
    }
  })
})

test('metadados únicos, contrato de indexação e JSON-LD consistente', async ({
  page,
  request,
}) => {
  const origin = process.env.PUBLIC_SITE_URL?.trim().replace(/\/$/, '')
  const indexable = Boolean(
    origin && process.env.PUBLIC_SITE_INDEXABLE === 'true',
  )
  const titles = new Set()
  const descriptions = new Set()
  for (const path of routes) {
    await page.goto(path)
    const description = await page
      .locator('meta[name="description"]')
      .getAttribute('content')
    expect(description?.length).toBeGreaterThan(70)
    titles.add(await page.title())
    descriptions.add(description)
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      'content',
      await page.title(),
    )
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      'content',
      origin ? 'summary_large_image' : 'summary',
    )
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      'content',
      indexable ? 'index, follow' : 'noindex, follow',
    )
    if (origin) {
      const canonical = origin + (path === '/' ? path : path + '/')
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        canonical,
      )
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
        'content',
        canonical,
      )
    } else {
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(0)
    }
  }
  expect(titles.size).toBe(routes.length)
  expect(descriptions.size).toBe(routes.length)

  await page.goto('/rota-inexistente')
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    'content',
    'noindex, follow',
  )
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0)
  expect((await request.get('/favicon.png')).ok()).toBeTruthy()

  await page.goto('/')
  const schema = page.locator('script[type="application/ld+json"]')
  const homeGraph = JSON.parse((await schema.textContent()) ?? '')
  const organization = {
    '@type': 'Organization',
    name: 'Via Exemplo Vistoria Veicular',
    sameAs: [
      'https://social.example/facebook',
      'https://social.example/instagram',
    ],
  }
  if (origin) {
    expect(homeGraph['@graph']).toEqual([
      { ...organization, '@id': origin + '/#organizacao', url: origin + '/' },
      expect.objectContaining({
        '@type': 'WebSite',
        '@id': origin + '/#site',
        url: origin + '/',
      }),
    ])
  } else {
    expect(homeGraph['@graph']).toEqual([organization])
  }
  for (const [slug, city, phone, latitude, longitude] of [
    ['vila-norte', 'Vila Norte', '+0000000000001', 0.125, 0.25],
    ['vila-sul', 'Vila Sul', '+0000000000002', 0.375, 0.5],
  ]) {
    await page.goto('/unidades/' + slug)
    const unit = JSON.parse((await schema.textContent()) ?? '')['@graph'].find(
      (node: { '@type': string }) => node['@type'] === 'LocalBusiness',
    )
    expect(unit).toMatchObject({
      name: 'Via Exemplo Vistoria Veicular — Unidade ' + city,
      telephone: phone,
      address: {
        addressLocality: city,
        addressRegion: 'SP',
        addressCountry: 'BR',
      },
      geo: { latitude, longitude },
    })
    expect(
      unit.openingHoursSpecification.map(
        ({ opens, closes }: { opens: string; closes: string }) => [
          opens,
          closes,
        ],
      ),
    ).toEqual([
      ['08:30', '17:30'],
      ['09:00', '13:00'],
    ])
    await expect(page.getByRole('main')).toContainText(unit.taxID)
  }
})

test('todos os links internos renderizados resolvem rotas e âncoras', async ({
  page,
  request,
}) => {
  const targets = new Set<string>()
  for (const route of [...routes, '/rota-inexistente']) {
    await page.goto(route)
    for (const href of await page
      .locator('a[href]')
      .evaluateAll((links) =>
        links
          .map((link) => (link as HTMLAnchorElement).href)
          .filter((href) => new URL(href).origin === location.origin),
      ))
      targets.add(href)
  }
  const checkedPaths = new Set<string>()
  for (const href of targets) {
    const target = new URL(href)
    const path = target.pathname + target.search
    if (!checkedPaths.has(path)) {
      const response = await request.get(path)
      expect(response.status(), href).toBe(
        target.pathname === '/rota-inexistente' ? 404 : 200,
      )
      checkedPaths.add(path)
    }
    if (target.hash) {
      await page.goto(href)
      await expect(page.locator(target.hash), href).toHaveCount(1)
    }
  }
})

for (const route of [...routes, '/rota-inexistente']) {
  test(`axe WCAG 2.2 AA em ${route} com desktop e menu mobile`, async ({
    page,
  }, info) => {
    await page.goto(route)
    await page.evaluate(() => document.fonts.ready.then(() => undefined))
    for (const width of [1536, 390]) {
      await page.setViewportSize({ width, height: 900 })
      if (width === 390)
        await page
          .getByRole('navigation', { name: 'Navegação principal' })
          .locator('summary')
          .click()
      if (route === '/duvidas-frequentes' && width === 1536) {
        for (const question of await page.locator('main details summary').all())
          await question.click()
      }
      const report = await new AxeBuilder({ page }).withTags(levelAA).analyze()
      const violations = report.violations.map(({ id, impact, nodes }) => ({
        id,
        impact,
        nodes: nodes.map(({ target, failureSummary }) => ({
          target,
          failureSummary,
        })),
      }))
      if (violations.length)
        await info.attach('axe-' + width, {
          body: JSON.stringify(violations, null, 2),
          contentType: 'application/json',
        })
      expect(violations).toEqual([])
    }
  })
}

test('legibilidade com texto ampliado, movimento reduzido e navegação por teclado', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 900 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/contato#whatsapp')
  await page.addStyleTag({ content: 'html { font-size: 200%; }' })
  const choice = page.getByRole('region', { name: 'Escolha uma unidade' })
  await expect(choice).toBeFocused()
  const width = await page.evaluate(() => document.documentElement.scrollWidth)
  expect(width).toBe(320)
  await page.keyboard.press('Tab')
  await expect(
    choice.getByRole('link', { name: /WhatsApp.*Vila Norte/ }),
  ).toBeFocused()

  for (const path of ['/', '/servicos', '/duvidas-frequentes']) {
    await page.goto(path)
    await page.addStyleTag({ content: 'html { font-size: 200%; }' })
    if (path === '/duvidas-frequentes') {
      await page.locator('main details').evaluateAll((questions) => {
        for (const question of questions) {
          question.setAttribute('open', '')
        }
      })
    }
    await page.evaluate(() => document.fonts.ready.then(() => undefined))
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      path,
    ).toBe(320)
  }
})
