import { expect, test } from '@playwright/test'

test.use({ javaScriptEnabled: false })

for (const { city, slug } of [
  { city: 'Vila Norte', slug: 'vila-norte' },
  { city: 'Vila Sul', slug: 'vila-sul' },
]) {
  test(`navega por toque usando o nome e a foto de ${city}, sem JavaScript`, async ({
    page,
  }) => {
    const section = page.getByRole('region', {
      name: 'Encontre a Via Exemplo mais perto de você.',
    })
    for (const name of [city, 'Foto da unidade de ' + city]) {
      await page.goto('/')
      const link = section.getByRole('link', { name, exact: true })
      await link.tap()
      await expect(page).toHaveURL(new RegExp('/unidades/' + slug + '/?$'))
      await expect(
        page.getByRole('heading', { level: 1, name: 'Unidade ' + city }),
      ).toBeVisible()
    }
  })
}

test('menu e FAQ permanecem utilizáveis por toque sem JavaScript', async ({
  page,
}) => {
  await page.goto('/')
  const nav = page.getByRole('navigation', { name: 'Navegação principal' })
  await nav.locator('summary').tap()
  await nav.getByRole('link', { name: 'Dúvidas frequentes' }).tap()
  const question = page.getByText(
    'Quais documentos preciso levar para a Vistoria de Segurança Veicular?',
    { exact: true },
  )
  await question.tap()
  await page.getByRole('link', { name: 'Fale com a equipe da unidade' }).tap()
  await expect(page).toHaveURL(/\/contato\/?#whatsapp$/)
  await expect(
    page
      .getByRole('region', { name: 'Escolha uma unidade' })
      .getByRole('heading', { level: 3 }),
  ).toHaveCount(2)
})
