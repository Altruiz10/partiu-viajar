import { expect, test } from '@playwright/test'
import { gerar, votarNoRio } from '../apoio/passos'
import { simularServicos } from '../apoio/servicos'

// A montagem de teste responde com os mesmos cabeçalhos de public/_headers (vite.config.ts).

test('FR-039: o caminho inteiro não chama nenhum endereço fora do contrato nem esbarra na política de segurança', async ({ page }) => {
  const erros: string[] = []
  await page.addInitScript(() => addEventListener('securitypolicyviolation', (e) => console.error(`CSP ${e.violatedDirective} ${e.blockedURI}`)))
  page.on('console', (m) => m.type() === 'error' && m.text().startsWith('CSP') && erros.push(m.text()))
  const servidores = new Set<string>()
  page.on('request', (r) => r.url().startsWith('http') && servidores.add(new URL(r.url()).hostname))
  const barrados = await simularServicos(page)
  await votarNoRio(page, 6)
  await page.getByRole('button', { name: 'Edit trip' }).click()
  await page.getByRole('group', { name: 'Language' }).getByRole('button', { name: /^PT/ }).click()
  await page.getByRole('group', { name: 'Idioma' }).getByRole('button', { name: /^EN/ }).click()
  await page.getByRole('button', { name: 'Close' }).first().click()
  await gerar(page)
  await expect(page.locator('.leaflet-tile-loaded').first()).toBeAttached()
  await page.getByLabel('Notes').fill('SEGREDO-DA-PESSOA')
  await page.getByRole('button', { name: /before you go/ }).click()
  await page.getByRole('button', { name: 'Close' }).click()
  const permitidos = ['localhost', 'query.wikidata.org', 'en.wikipedia.org', 'pt.wikipedia.org', 'commons.wikimedia.org', 'tile.openstreetmap.org']
  expect([...servidores].filter((s) => !permitidos.includes(s))).toEqual([])
  expect(barrados).toEqual([])
  expect(erros).toEqual([])
})

test('FR-039: a política do site barra qualquer outro endereço e código de fora', async ({ page }) => {
  await page.goto('/')
  const resultado = await page.evaluate(async () => {
    const barrados: string[] = []
    addEventListener('securitypolicyviolation', (e) => barrados.push(e.effectiveDirective))
    await fetch('https://example.com/coleta').catch(() => {})
    const img = new Image()
    img.src = 'https://example.com/pixel.gif'
    const script = document.createElement('script')
    script.textContent = 'window.invadido = true'
    document.head.append(script)
    await new Promise((r) => setTimeout(r, 300))
    return { barrados: barrados.sort(), invadido: 'invadido' in window }
  })
  expect(resultado).toEqual({ barrados: ['connect-src', 'img-src', 'script-src-elem'], invadido: false })
})

test('FR-039: nada é guardado em cookie, e o site não pode ser aberto dentro de outro', async ({ page, context }) => {
  const r = await page.goto('/')
  expect(await context.cookies()).toEqual([])
  expect(r!.headers()).toMatchObject({ 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin' })
  expect(r!.headers()['content-security-policy']).toContain("frame-ancestors 'none'")
})
