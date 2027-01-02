import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { gerar, votarNoRio } from '../apoio/passos'
import { simularServicos } from '../apoio/servicos'

const semFalhas = async (page: Page) => {
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
  expect(violations.map((v) => `${v.id} ${v.nodes[0]?.target}`)).toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
}
/** Troca as vozes do aparelho por estas e anota o que foi falado. */
const comVozes = (page: Page, idiomas: string[]) => page.addInitScript((langs) => {
  const falado: string[] = []
  Object.assign(window, { falado })
  Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: class { lang = ''; voice = null; constructor(public text: string) {} } })
  Object.defineProperty(window, 'speechSynthesis', {
    value: { getVoices: () => langs.map((lang) => ({ lang })), addEventListener() {}, removeEventListener() {}, cancel() {}, speak: (f: { text: string; lang: string }) => falado.push(`${f.lang}: ${f.text}`) },
  })
}, idiomas)
const abrirMotorista = async (page: Page) => {
  await page.getByRole('button', { name: /^Day 1/ }).first().click()
  const parada = page.getByTestId('parada').filter({ hasText: 'Christ the Redeemer' })
  for (let d = 2; d <= 3 && (await parada.count()) === 0; d++) await page.getByRole('button', { name: `Day ${d}`, exact: true }).click()
  await parada.getByRole('button').click()
  // A foto não pode encolher quando o painel tem muito conteúdo.
  expect((await page.getByRole('dialog').locator('.fotos').boundingBox())!.height).toBeGreaterThan(180)
  await page.getByRole('button', { name: 'Show to driver' }).click()
  return page.getByRole('dialog', { name: 'Show to driver' })
}

test.describe('sem internet', () => {
  test.use({ serviceWorkers: 'allow' })
  test('FR-032 e FR-033: o guia abre sem internet, com fonte e data em cada assunto', async ({ page, context }) => {
    await simularServicos(page)
    await votarNoRio(page, 5)
    await page.evaluate(() => navigator.serviceWorker.ready)
    await context.setOffline(true)
    await page.close()
    page = await context.newPage()
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await page.getByRole('navigation').getByRole('button', { name: 'Itinerary' }).click()
    await page.getByRole('button', { name: 'Brazil: before you go' }).click()
    const guia = page.getByRole('dialog', { name: 'Brazil: before you go' })
    await expect(guia.getByRole('link', { name: /190/ })).toHaveAttribute('href', 'tel:190')
    for (const titulo of ['Visa and documents', 'Money and payments', 'Phone and internet', 'Plugs and voltage', 'Getting around', 'Safety', 'Health']) {
      const assunto = guia.getByRole('region', { name: titulo })
      await expect(assunto.getByRole('link').first()).toHaveAttribute('href', /^https:/)
      await expect(assunto.getByText(/Checked on .*2027/)).toBeVisible()
    }
    await semFalhas(page)
  })
})

test('FR-032, FR-034 e FR-035: fora do Brasil não há guia nem motorista, mas há rota', async ({ page }) => {
  await simularServicos(page)
  await page.goto('/')
  await page.getByRole('button', { name: /^Paris/ }).click()
  await page.getByRole('button', { name: 'Want to go', exact: true }).click()
  await page.getByRole('button', { name: 'Keep swiping' }).click()
  await page.getByRole('navigation').getByRole('button', { name: 'Itinerary' }).click()
  await page.getByRole('button', { name: 'Create itinerary' }).click()
  await expect(page.getByRole('heading', { name: 'Your 3 days in Paris' })).toBeVisible()
  await expect(page.getByRole('button', { name: /before you go/ })).toHaveCount(0)
  await page.getByRole('button', { name: /^Day 1/ }).first().click()
  await expect(page.getByRole('link', { name: /Google Maps/ }).first()).toHaveAttribute('href', /^https:\/\/www\.google\.com\/maps\/dir\//)
  await page.getByTestId('parada').first().getByRole('button').click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Show to driver' })).toHaveCount(0)
})

test('FR-035: com voz em português, o nome sai em português e cada frase pode ser ouvida', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await comVozes(page, ['en-US', 'pt-BR'])
  await simularServicos(page)
  await votarNoRio(page, 6)
  await gerar(page)
  const tela = await abrirMotorista(page)
  await expect(tela.getByText('Cristo Redentor e Corcovado')).toBeVisible()
  await expect(tela.getByText('Please take me to this place.')).toBeVisible()
  await tela.getByRole('button', { name: 'Listen: Por favor, me leve a este lugar.' }).click()
  await tela.getByRole('button', { name: 'Listen: Cristo Redentor e Corcovado' }).click()
  expect(await page.evaluate(() => (window as unknown as { falado: string[] }).falado)).toEqual(['pt-BR: Por favor, me leve a este lugar.', 'pt-BR: Cristo Redentor e Corcovado'])
  await semFalhas(page)
})

test('FR-035: sem voz em português, não há botão de ouvir, e a tela explica', async ({ page }) => {
  await comVozes(page, ['en-US'])
  await simularServicos(page)
  await votarNoRio(page, 6)
  await gerar(page)
  const tela = await abrirMotorista(page)
  await expect(tela.getByText(/no Portuguese voice/)).toBeVisible()
  await expect(tela.getByRole('button', { name: /^Listen/ })).toHaveCount(0)
})
