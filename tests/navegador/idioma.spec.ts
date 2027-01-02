import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { gerar, votarNoRio } from '../apoio/passos'
import { simularServicos } from '../apoio/servicos'

const idioma = (page: Page, nome: RegExp) => page.getByRole('group', { name: /Language|Idioma/ }).getByRole('button', { name: nome })

test('FR-028: abre em inglês em aparelho em português, com os três botões, e lembra a escolha', async ({ page }) => {
  await simularServicos(page)
  await page.goto('/')
  expect(await page.evaluate(() => navigator.language)).toBe('pt-BR')
  await expect(page.getByRole('heading', { name: 'Match with your next destination' })).toBeVisible()
  await expect(idioma(page, /^EN/)).toHaveAttribute('aria-pressed', 'true')
  await expect(idioma(page, /^ES/)).toBeVisible()
  await idioma(page, /^PT/).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
  await expect(page.getByRole('button', { name: /^País/ })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('button', { name: /^País/ })).toBeVisible()
  await expect(idioma(page, /^PT/)).toHaveAttribute('aria-pressed', 'true')
})

test('FR-029, FR-030 e FR-031: o roteiro muda de idioma, mas não de ordem, e a anotação fica como está', async ({ page }) => {
  await simularServicos(page)
  await votarNoRio(page, 6)
  await gerar(page)
  await page.getByLabel('Notes').fill('Hotel at 2 PM')
  const lugares = () => page.getByTestId('dia').evaluateAll((l) => l.map((d) => d.textContent!.split('·').length))
  const antes = await lugares()
  await page.getByRole('button', { name: 'Edit trip' }).click()
  await idioma(page, /^PT/).click()
  await page.getByRole('button', { name: 'Fechar' }).click()
  await expect(page.getByRole('heading', { name: 'Seus 3 dias em Rio de Janeiro' })).toBeVisible()
  await expect(page.getByTestId('dia').first()).toContainText(/Dia 1.*de /)
  await expect(page.getByLabel('Anotações')).toHaveValue('Hotel at 2 PM')
  expect(await lugares()).toEqual(antes)
  await page.getByRole('button', { name: /^Dia 1/ }).first().click()
  await expect(page.getByTestId('parada').first()).toContainText('9:00 – 11:30')
})

test('FR-030: cidade fora do catálogo tem os lugares traduzidos; sem a fonte, avisa e mantém', async ({ page }) => {
  let semFonte = false
  await simularServicos(page)
  await page.route(/query\.wikidata\.org/, (r) => (semFonte ? r.abort() : r.fallback()))
  await page.goto('/')
  await page.getByRole('button', { name: /^Country/ }).click()
  for (const [texto, opcao] of [['bra', 'Brazil'], ['minas', 'Minas Gerais'], ['ouro p', 'Ouro Preto']] as const) {
    await page.getByRole('combobox').fill(texto)
    await page.getByRole('option', { name: opcao, exact: true }).click()
  }
  await expect(page.getByTestId('cartao')).toBeVisible()
  await expect(page.getByRole('heading', { name: /Church of Saint Francis/ })).toBeVisible()
  await page.getByRole('button', { name: 'Edit trip' }).click()
  await idioma(page, /^PT/).click()
  await page.getByRole('button', { name: 'Fechar' }).click()
  await expect(page.getByRole('heading', { name: 'Igreja São Francisco de Assis' })).toBeVisible()
  semFonte = true
  await page.getByRole('button', { name: 'Editar viagem' }).click()
  await idioma(page, /^ES/).click()
  await page.getByRole('button', { name: 'Cerrar' }).first().click()
  await expect(page.getByText(/siguen en el idioma anterior/)).toBeVisible({ timeout: 10_000 })
  await expect(page.getByRole('heading', { name: 'Igreja São Francisco de Assis' })).toBeVisible()
})

for (const [botao, abas] of [[/^PT/, ['Deslizar', 'Matches', 'Roteiro']], [/^ES/, ['Deslizar', 'Matches', 'Itinerario']]] as const) {
  test(`FR-029 e FR-041: telas em ${abas[2]} sem rolagem lateral nem falha de acessibilidade`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await simularServicos(page)
    await votarNoRio(page, 6)
    await gerar(page)
    await page.goto('about:blank')
    await page.goto('/')
    await idioma(page, botao).click()
    for (const nome of ['', ...abas]) {
      if (nome) await page.locator('nav').getByRole('button', { name: nome }).click()
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), nome).toBe(true)
      // No fim da página, para a barra de abas não cobrir metade de um botão e falsear o tamanho dele.
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
      expect(violations.map((v) => `${nome}: ${v.id} ${v.nodes[0]?.target}`)).toEqual([])
    }
  })
}
