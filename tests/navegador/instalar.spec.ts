import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { simularServicos } from '../apoio/servicos'

const semFalhas = async (page: Page) => {
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
  expect(violations.map((v) => `${v.id} ${v.nodes[0]?.target}`)).toEqual([])
}
const aviso = (page: Page) => page.getByRole('region', { name: 'Install Partiu Viajar' })
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'

test('FR-036: com instalação direta, o aviso chama a janela do navegador e some depois de instalar', async ({ page }) => {
  await simularServicos(page)
  await page.goto('/')
  await page.evaluate(() => {
    const e = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
      prompt: () => { Object.assign(window, { pediu: true }); return Promise.resolve() }, userChoice: Promise.resolve({ outcome: 'accepted' }),
    })
    window.dispatchEvent(e)
  })
  await aviso(page).getByRole('button', { name: 'Install', exact: true }).click()
  expect(await page.evaluate(() => (window as unknown as { pediu?: boolean }).pediu)).toBe(true)
  await page.evaluate(() => window.dispatchEvent(new Event('appinstalled')))
  await expect(aviso(page)).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Install app' })).toHaveCount(0)
})

test('FR-036: o app declara nome, ícones e tela cheia', async ({ page, request }) => {
  await page.goto('/')
  const endereco = await page.locator('link[rel="manifest"]').getAttribute('href')
  const m = await (await request.get(endereco!)).json()
  expect(m).toMatchObject({ name: 'Partiu Viajar', display: 'standalone', start_url: '/' })
  expect(m.icons.map((i: { sizes: string }) => i.sizes)).toEqual(expect.arrayContaining(['192x192', '512x512']))
  expect(m.icons.some((i: { purpose?: string }) => i.purpose === 'maskable')).toBe(true)
  for (const src of [...m.icons.map((i: { src: string }) => i.src), await page.locator('link[rel="apple-touch-icon"]').getAttribute('href')]) {
    const r = await request.get(new URL(src, page.url()).href)
    expect(r.headers()['content-type'], src).toBe('image/png')
  }
})

test.describe('iPhone', () => {
  test.use({ userAgent: IPHONE, viewport: { width: 390, height: 700 }, hasTouch: true })
  test('FR-036, FR-037 e FR-046: aviso com o risco do Safari, passo a passo e "Agora não" por 7 dias', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.clock.install({ time: new Date('2027-01-10T12:00:00') })
    await simularServicos(page)
    await page.goto('/')
    await expect(aviso(page)).toContainText(/Safari may delete your trips after 7 days/)
    await expect(aviso(page)).toContainText(/trips you made in Safari will not appear/)
    await semFalhas(page)
    await aviso(page).getByRole('button', { name: 'Install', exact: true }).click()
    const passos = page.getByRole('dialog', { name: 'Install app' })
    await expect(passos.getByRole('listitem')).toHaveCount(3)
    await expect(passos).toContainText('Add to Home Screen')
    await expect(passos).toContainText(/trips you made in Safari will not appear/)
    await semFalhas(page)
    await passos.getByRole('button', { name: 'Close' }).click()
    await aviso(page).getByRole('button', { name: 'Not now' }).click()
    await expect(aviso(page)).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Install app' })).toBeVisible()
    await page.clock.setFixedTime(new Date('2027-01-16T12:00:00'))
    await page.reload()
    await expect(page.getByRole('button', { name: 'Install app' })).toBeVisible()
    await expect(aviso(page)).toHaveCount(0)
    await page.clock.setFixedTime(new Date('2027-01-17T12:00:00'))
    await page.reload()
    await expect(aviso(page)).toBeVisible()
  })
  test('FR-036: aberto pelo ícone, não há aviso nem botão', async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true }))
    await simularServicos(page)
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(aviso(page)).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Install app' })).toHaveCount(0)
  })
})
