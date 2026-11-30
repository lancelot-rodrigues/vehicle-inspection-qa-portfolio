import { expect, test } from '@playwright/test'

const routes = [
  '/',
  '/servicos',
  '/sobre',
  '/unidades',
  '/unidades/vila-norte',
  '/unidades/vila-sul',
  '/duvidas-frequentes',
  '/contato',
  '/rota-inexistente',
]

for (const width of [320, 390, 768, 1024, 1536]) {
  test(`exibe as nove páginas a ${width} px sem rolagem horizontal ou imagens quebradas`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 })
    for (const path of routes) {
      const response = await page.goto(path)
      expect(response?.status(), path).toBe(
        path === '/rota-inexistente' ? 404 : 200,
      )
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      const layout = await page.evaluate(async () => {
        await document.fonts.ready
        const images = [...document.images]
        await Promise.all(
          images.map(async (image) => {
            image.loading = 'eager'
            await image.decode()
          }),
        )
        return {
          width: document.documentElement.scrollWidth,
          images: images.length,
          loaded: images.filter((image) => image.naturalWidth > 0).length,
          fonts: [...document.fonts]
            .filter((font) => font.status === 'loaded')
            .map((font) => font.family),
        }
      })
      expect(layout.width, path).toBe(width)
      expect(layout.images, path).toBeGreaterThan(0)
      expect(layout.loaded, path).toBe(layout.images)
      expect(layout.fonts, path).toEqual(
        expect.arrayContaining(['Inter', 'Montserrat']),
      )
    }
  })
}

test.describe('navegação sem JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } })

  test('abre, fecha e navega pelo menu mobile com o teclado', async ({
    page,
  }) => {
    await page.goto('/')
    await page.keyboard.press('Tab')
    await expect(
      page.getByRole('link', { name: 'Ir para o conteúdo' }),
    ).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('main')).toBeFocused()

    const nav = page.getByRole('navigation', { name: 'Navegação principal' })
    const menu = nav.locator('summary')
    const services = nav.getByRole('link', { name: 'Serviços', exact: true })
    await expect(services).toBeHidden()
    await menu.focus()
    await page.keyboard.press('Enter')
    await expect(services).toBeVisible()
    await page.keyboard.press('Space')
    await expect(services).toBeHidden()
    await page.keyboard.press('Enter')
    await page.keyboard.press('Tab')
    await expect(
      nav.getByRole('link', { name: 'Início', exact: true }),
    ).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(services).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/servicos\/?$/)
    const contact = page.getByRole('link', {
      name: 'Atendimento pelo WhatsApp sobre Vistoria Cautelar',
    })
    await contact.focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/contato\/?#whatsapp$/)
    const choice = page.getByRole('region', { name: 'Escolha uma unidade' })
    await expect(choice).toBeFocused()
    await expect(choice.locator('.contact-picker-icon')).toBeVisible()
    await page.keyboard.press('Tab')
    await expect(
      choice.getByRole('link', { name: /WhatsApp.*Vila Norte/ }),
    ).toBeFocused()
  })

  test('abre e fecha respostas do FAQ com o teclado e oferece os canais de contato', async ({
    page,
  }) => {
    await page.goto('/duvidas-frequentes')
    const questions = page.getByRole('main').locator('summary')
    await expect(questions).toHaveCount(13)
    const sharedServices = questions.filter({
      hasText: 'As duas unidades oferecem os mesmos serviços?',
    })
    await sharedServices.focus()
    await page.keyboard.press('Enter')
    await expect(
      page.getByRole('link', { name: 'Consulte as unidades' }),
    ).toBeVisible()
    const hours = questions.filter({
      hasText: 'Quais são os horários de funcionamento?',
    })
    const schedule = page
      .getByRole('definition')
      .filter({ hasText: '08h30 às 17h30' })
    await expect(schedule).toBeHidden()
    await hours.focus()
    await page.keyboard.press('Space')
    await expect(schedule).toBeVisible()
    await expect(page.getByRole('definition')).toHaveText([
      '08h30 às 17h30',
      '09h00 às 13h00',
      'Fechado',
    ])
    await page.keyboard.press('Enter')
    await expect(schedule).toBeHidden()

    const documents = page.getByRole('main').locator('details').filter({
      hasText:
        'Quais documentos preciso levar para a Vistoria de Segurança Veicular?',
    })
    await documents.locator('summary').focus()
    await page.keyboard.press('Enter')
    await expect(documents.getByRole('listitem')).toHaveText([
      /CRLV.*impresso ou digital/,
      /CNH.*condutor/,
      /Token.*Detran-SP/,
    ])
    const contact = documents.getByRole('link', {
      name: 'Fale com a equipe da unidade',
    })
    await expect(contact).toBeVisible()
    await contact.focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/contato\/?#whatsapp$/)
  })
})
