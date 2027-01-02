import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { aba, gerar, votarNoRio } from '../apoio/passos'
import { simularServicos } from '../apoio/servicos'

const conferir = async (page: Page, onde: string) => {
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
  expect(violations.map((v) => `${onde}: ${v.id} ${v.nodes[0]?.target}`)).toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), onde).toBeLessThanOrEqual(0)
}
/** Chega ao botão só com Tab, confere que o foco se vê e aperta Enter. */
async function teclar(page: Page, alvo: Locator, tecla = 'Enter') {
  for (let i = 0; i < 80; i++) {
    if (await alvo.evaluate((e) => e === document.activeElement).catch(() => false)) {
      expect(await alvo.evaluate((e) => getComputedStyle(e).outlineStyle)).not.toBe('none')
      await page.keyboard.press(tecla)
      return
    }
    await page.keyboard.press('Tab')
  }
  throw new Error(`o Tab não chegou a ${alvo}`)
}

test('SC-006: da tela inicial ao motorista só com o teclado', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await simularServicos(page)
  await page.goto('/')
  await teclar(page, page.getByRole('button', { name: /^Country/ }))
  for (const [texto, primeira] of [['braz', 'Brazil'], ['minas g', 'Minas Gerais'], ['ouro pre', 'Ouro Preto']] as const) {
    await expect(page.getByRole('combobox')).toBeFocused()
    await page.keyboard.type(texto)
    await expect(page.getByRole('option').first()).toHaveText(primeira)
    await page.keyboard.press('Enter')
  }
  await expect(page.getByTestId('cartao')).toBeVisible()
  await page.keyboard.press('ArrowRight')
  await teclar(page, page.getByRole('button', { name: 'Keep swiping' }))
  for (const t of ['ArrowRight', 'ArrowLeft', 'ArrowRight', 'ArrowRight']) await page.keyboard.press(t)
  await teclar(page, aba(page, 'Itinerary'))
  await teclar(page, page.getByRole('button', { name: 'Create itinerary' }))
  await expect(page.getByRole('heading', { name: 'Your 3 days in Ouro Preto' })).toBeVisible()
  await teclar(page, page.getByTestId('dia').first().getByRole('button'))
  await teclar(page, page.getByRole('button', { name: 'Edit day' }))
  const primeira = (await page.getByTestId('editavel').first().locator('strong').textContent())!
  await teclar(page, page.getByRole('button', { name: `Move ${primeira} down` }))
  await expect(page.getByTestId('editavel').nth(1)).toContainText(primeira)
  await teclar(page, page.getByRole('button', { name: 'Done' }))
  await teclar(page, page.getByTestId('parada').first().getByRole('button'))
  await teclar(page, page.getByRole('button', { name: 'Show to driver' }))
  await expect(page.getByRole('dialog', { name: 'Show to driver' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog', { name: 'Show to driver' })).toHaveCount(0)
})

for (const tema of ['light', 'dark'] as const) {
  test(`FR-041: guia, motorista, instalação e créditos sem falha automática, tema ${tema}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: tema, reducedMotion: 'reduce' })
    await simularServicos(page)
    await page.goto('/')
    await page.getByRole('button', { name: 'Credits and sources' }).click()
    const creditos = page.getByRole('dialog', { name: 'Credits and sources' })
    await expect(creditos.getByText(/Dec 30, 2026/)).toBeVisible()
    await creditos.getByText('Photos of Rio de Janeiro').click()
    await expect(creditos.getByRole('link', { name: 'Wikimedia Commons' }).first()).toHaveAttribute('href', /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/)
    await conferir(page, 'créditos')
    await page.keyboard.press('Escape')
    await page.evaluate(() => window.dispatchEvent(Object.assign(new Event('beforeinstallprompt', { cancelable: true }), { prompt: () => Promise.resolve() })))
    await expect(page.getByRole('region', { name: 'Install Partiu Viajar' })).toBeVisible()
    await conferir(page, 'instalar')
    await votarNoRio(page, 6)
    await gerar(page)
    await page.getByRole('button', { name: /before you go/ }).click()
    await conferir(page, 'guia')
    await page.keyboard.press('Escape')
    await page.getByTestId('dia').first().getByRole('button').click()
    await expect(page.getByRole('link', { name: /Google Maps/ }).first()).toBeVisible()
    await conferir(page, 'dia com rota')
    await page.getByTestId('parada').first().getByRole('button').click()
    await page.getByRole('button', { name: 'Show to driver' }).click()
    await conferir(page, 'motorista')
  })
}
