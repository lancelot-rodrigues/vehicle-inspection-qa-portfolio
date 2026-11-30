import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import { relative, join } from 'node:path'
import process from 'node:process'
import { fileURLToPath, URL } from 'node:url'
import { before, test } from 'node:test'
import { build } from 'astro'

const output = new URL('../.cache/production-simulated/', import.meta.url)
const preview = new URL('../.cache/homologacao-simulated/', import.meta.url)
const origin = 'https://vehicle-inspection.example'
const routes = [
  '',
  'servicos/',
  'sobre/',
  'unidades/',
  'unidades/vila-norte/',
  'unidades/vila-sul/',
  'duvidas-frequentes/',
  'contato/',
]
const load = (path) => readFile(new URL(path, output), 'utf8')

before(async () => {
  process.env.PUBLIC_SITE_URL = origin
  process.env.PUBLIC_SITE_INDEXABLE = 'true'
  await build({ outDir: fileURLToPath(output), logLevel: 'error' })
  process.env.PUBLIC_SITE_INDEXABLE = 'false'
  await build({ outDir: fileURLToPath(preview), logLevel: 'error' })
})

test('homologação declara noindex, mantém a canônica e bloqueia o rastreamento', async () => {
  const read = (path) => readFile(new URL(path, preview), 'utf8')
  assert.equal(await read('robots.txt'), 'User-agent: *\nDisallow: /\n')
  assert.doesNotMatch(await read('sitemap.xml'), /<loc>/)
  for (const route of routes) {
    const html = await read(route + 'index.html')
    assert.match(html, /name="robots" content="noindex, follow"/)
    assert.ok(
      html.includes('rel="canonical" href="' + origin + '/' + route + '"'),
    )
  }
})

test('sitemap e robots apontam para as oito páginas indexáveis', async () => {
  const sitemap = await load('sitemap.xml')
  assert.match(
    sitemap,
    /<urlset xmlns="http:\/\/www.sitemaps.org\/schemas\/sitemap\/0.9">/,
  )
  assert.deepEqual(
    [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
      .map((match) => match[1])
      .sort(),
    routes.map((route) => origin + '/' + route).sort(),
  )
  assert.equal(
    await load('robots.txt'),
    'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\n',
  )
  const notFound = await load('404.html')
  assert.match(notFound, /name="robots" content="noindex, follow"/)
  assert.doesNotMatch(notFound, /rel="canonical"/)
})

test('canonical, Open Graph e dados estruturados usam a origem configurada', async () => {
  for (const route of routes) {
    const html = await load(route + 'index.html')
    const canonical = origin + '/' + route
    assert.ok(html.includes('rel="canonical" href="' + canonical + '"'))
    assert.ok(html.includes('property="og:url" content="' + canonical + '"'))
    const socialImage = html.match(/property="og:image" content="([^"]+)"/)?.[1]
    assert.ok(socialImage?.startsWith(origin + '/_astro/'))
    assert.ok(
      (await readFile(new URL(socialImage.replace(origin + '/', ''), output)))
        .length > 0,
    )
    assert.match(html, /name="twitter:card" content="summary_large_image"/)
    assert.match(html, /name="robots" content="index, follow"/)
    const json = html.match(
      /<script type="application\/ld\+json">([^<]+)<\/script>/,
    )?.[1]
    if (
      route === '' ||
      (route.startsWith('unidades/') && route !== 'unidades/')
    ) {
      const data = JSON.parse(json)
      assert.equal(data['@context'], 'https://schema.org')
      const expectedType = route ? 'LocalBusiness' : 'WebSite'
      const local = data['@graph'].find(
        (node) => node['@type'] === expectedType,
      )
      assert.equal(local.url, canonical)
      assert.equal(data['@graph'][0]['@id'], origin + '/#organizacao')
    }
    assert.doesNotMatch(html, /https?:\/\/(?:localhost|127\.0\.0\.1)/i)
  }
})

test('dist simulado contém somente os arquivos públicos esperados', async () => {
  const files = (
    await readdir(output, { recursive: true, withFileTypes: true })
  )
    .filter((entry) => entry.isFile())
    .map((entry) =>
      relative(
        fileURLToPath(output),
        join(entry.parentPath, entry.name),
      ).replaceAll('\\', '/'),
    )
  const allowed =
    /^(?:_astro\/[^/]+\.(?:css|webp|jpe?g|woff2|svg|png)|licenses\/(?:inter|montserrat|bootstrap-icons)\.txt|_headers|robots\.txt|sitemap\.xml|favicon\.png|404\.html)$/
  for (const relative of files) {
    assert.ok(
      allowed.test(relative) ||
        routes.map((route) => route + 'index.html').includes(relative),
      relative,
    )
    assert.doesNotMatch(relative, /\b(?:referencias|\.env|dist)\b/i)
  }
  assert.match(
    await load('unidades/vila-sul/index.html'),
    /vila-sul3-tratada\./,
  )
  const headers = await load('_headers')
  assert.match(headers, /Content-Security-Policy:.*script-src 'none'/)
  assert.match(headers, /X-Content-Type-Options: nosniff/)
  assert.match(headers, /\/404\.html\s+X-Robots-Tag: noindex/)
  assert.match(
    headers,
    /^https:\/\/vehicle-inspection-demo\.pages\.dev\/\*\s+X-Robots-Tag: noindex$/m,
  )
  assert.match(
    headers,
    /^https:\/\/:deployment\.vehicle-inspection-demo\.pages\.dev\/\*\s+X-Robots-Tag: noindex$/m,
  )
})

test('somente Serviços e FAQ exibem os três preços de demonstração, sem formulário de coleta', async () => {
  const prices = ['R$ 100,00', 'R$ 211,31', 'R$ 350,00']
  for (const route of [
    ...routes.map((route) => route + 'index.html'),
    '404.html',
  ]) {
    const html = await load(route)
    const exposesPrices =
      route === 'servicos/index.html' ||
      route === 'duvidas-frequentes/index.html'
    const renderedPrices = [...html.matchAll(/R\$\s*\d+(?:\.\d{3})*,\d{2}/g)]
      .map(([amount]) => amount.replace(/\s+/g, ' '))
      .sort()
    assert.deepEqual(renderedPrices, exposesPrices ? prices : [], route)
    if (!exposesPrices) assert.doesNotMatch(html, /\bCRLV(?:-e)?\b|\bCNH\b/i)
    assert.doesNotMatch(html, /<(?:form|input|textarea|select)\b/i, route)
    assert.doesNotMatch(
      html,
      /https?:\/\/(?:wa\.me|www\.google\.com\/maps|vehicle-inspection-demo\.pages\.dev)/i,
      route,
    )
  }
})
