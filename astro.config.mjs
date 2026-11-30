import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'astro/config'
import process from 'node:process'
import { URL } from 'node:url'

const configuredSite = process.env.PUBLIC_SITE_URL?.trim()
const site = configuredSite ? new URL(configuredSite) : undefined
if (
  site &&
  (site.protocol !== 'https:' ||
    !site.hostname.includes('.') ||
    site.hostname.endsWith('.localhost') ||
    /^[\d.]+$/.test(site.hostname) ||
    site.pathname !== '/' ||
    site.search ||
    site.hash ||
    site.port ||
    site.username ||
    site.password)
) {
  throw new Error(
    'PUBLIC_SITE_URL deve ser uma origem HTTPS de domínio público, sem porta ou caminho.',
  )
}

export default defineConfig({
  site: site?.href,
  output: 'static',
  devToolbar: { enabled: false },
  vite: {
    plugins: [tailwindcss()],
  },
})
