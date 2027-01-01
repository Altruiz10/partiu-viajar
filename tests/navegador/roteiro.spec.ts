import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { simularServicos } from '../apoio/servicos'

const aba = (page: Page, nome: string) => page.getByRole('navigation', { name: 'Main sections' }).getByRole('button', { name: nome })

async function votarNoRio(page: Page, quantos: number) {
  await page.goto('/')
  await page.getByRole('button', { name: /^Rio de Janeiro/ }).click()
  await expect(page.getByTestId('cartao')).toBeVisible()
  for (let i = 0; i < quantos; i++) {
    await page.getByRole('button', { name: 'Want to go', exact: true }).click()
    if (i === 0) await page.getByRole('button', { name: 'Keep swiping' }).click()
  }
}
async function gerar(page: Page) {
  await aba(page, 'Itinerary').click()
  await page.getByRole('button', { name: 'Create itinerary' }).click()
  await expect(page.getByRole('heading', { name: 'Your 3 days in Rio de Janeiro' })).toBeVisible()
}

test('SC-002: da tela inicial ao roteiro com 5 votos', async ({ page }) => {
  const barrados = await simularServicos(page)
  await votarNoRio(page, 5)
  await gerar(page)
  await expect(page.getByTestId('dia')).toHaveCount(3)
  await expect(page.getByText('didn’t fit', { exact: false })).toHaveCount(0)
  expect(barrados).toEqual([])
})

test('FR-011: avisa quantos ficaram de fora e mostra quais', async ({ page }) => {
  await simularServicos(page)
  await votarNoRio(page, 17)
  await gerar(page)
  await expect(page.getByText('2 matches didn’t fit')).toBeVisible()
  await expect(page.getByTestId('fora')).toHaveCount(2)
})

test('FR-013, FR-016 e FR-018: o dia mostra ordem, horário, sugestão e estimativa', async ({ page }) => {
  await simularServicos(page)
  await votarNoRio(page, 4)
  await gerar(page)
  await page.getByRole('button', { name: /^Day 1/ }).first().click()
  const paradas = page.getByTestId('parada')
  await expect(paradas.first()).toContainText('9:00 AM')
  expect(await paradas.count()).toBeGreaterThan(2)
  await expect(page.getByText('Suggestion').first()).toBeVisible()
  await expect(page.getByText('Times and travel are estimates.', { exact: false })).toBeVisible()
  await expect(page.getByText(/min (walk|by car)/).first()).toBeVisible()
  await paradas.first().getByRole('button').click()
  await expect(page.getByRole('dialog')).toBeVisible()
})

test('FR-019 e FR-045: mapa com paradas numeradas, crédito visível e um mapa de todos os dias', async ({ page }) => {
  await simularServicos(page)
  await votarNoRio(page, 6)
  await gerar(page)
  await expect(page.locator('.leaflet-marker-icon').first()).toBeVisible()
  await expect(page.getByRole('link', { name: 'OpenStreetMap' })).toBeVisible()
  await expect(page.getByText(/^\d+ stops$/)).toBeVisible()
  await expect(page.getByText(/km in total/)).toBeVisible()
  await page.getByRole('button', { name: /^Day 2/ }).first().click()
  const n = await page.getByTestId('parada').count()
  await expect(page.locator('.leaflet-marker-icon')).toHaveCount(n)
  await expect(page.locator('.leaflet-marker-icon').last()).toHaveText(String(n))
})

test('FR-019: sem o serviço de mapas, um desenho mostra as posições', async ({ page }) => {
  await simularServicos(page, { mapa: (r) => r.abort() })
  await votarNoRio(page, 6)
  await gerar(page)
  await page.getByRole('button', { name: /^Day 1/ }).first().click()
  await expect(page.getByTestId('mapa-simples')).toBeVisible()
  await expect(page.getByText('Map unavailable', { exact: false })).toBeVisible()
})

test('caso de borda: sem nenhum match, dá para gerar só com sugestões', async ({ page }) => {
  await simularServicos(page)
  await votarNoRio(page, 0)
  await gerar(page)
  await page.getByRole('button', { name: /^Day 1/ }).first().click()
  await expect(page.getByTestId('parada').first()).toContainText('Suggestion')
})

test('o botão voltar sai do dia para a visão geral, e recarregar mantém o roteiro', async ({ page }) => {
  await simularServicos(page)
  await votarNoRio(page, 5)
  await gerar(page)
  await page.getByRole('button', { name: /^Day 3/ }).first().click()
  const nomes = await page.getByTestId('parada').allInnerTexts()
  await page.reload()
  await expect(page.getByTestId('parada')).toHaveCount(nomes.length)
  expect(await page.getByTestId('parada').allInnerTexts()).toEqual(nomes)
  await page.goBack()
  await expect(page.getByRole('heading', { name: 'Your 3 days in Rio de Janeiro' })).toBeVisible()
})

test('match novo depois do roteiro: aparece de fora e entra ao refazer', async ({ page }) => {
  await simularServicos(page)
  await votarNoRio(page, 3)
  await gerar(page)
  await aba(page, 'Swipe').click()
  await page.getByRole('button', { name: 'Undo last vote' }).click()
  await page.getByRole('button', { name: 'Want to go', exact: true }).click()
  await aba(page, 'Itinerary').click()
  await expect(page.getByTestId('fora')).toHaveCount(1)
  await page.getByRole('button', { name: 'Rebuild itinerary' }).click()
  await expect(page.getByTestId('fora')).toHaveCount(0)
})

for (const tema of ['light', 'dark'] as const) {
  test(`FR-041: roteiro sem falha automática de acessibilidade, tema ${tema}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: tema, reducedMotion: 'reduce' })
    await simularServicos(page)
    await votarNoRio(page, 17)
    const conferir = async (onde: string) => {
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
      expect(violations.map((v) => `${onde}: ${v.id} ${v.nodes[0]?.html}`)).toEqual([])
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), onde).toBeLessThanOrEqual(0)
    }
    await aba(page, 'Itinerary').click()
    await conferir('antes de gerar')
    await page.getByRole('button', { name: 'Create itinerary' }).click()
    await expect(page.locator('.leaflet-marker-icon').first()).toBeVisible()
    await conferir('visão geral')
    await page.getByRole('button', { name: /^Day 1/ }).first().click()
    await expect(page.locator('.leaflet-marker-icon').first()).toBeVisible()
    await conferir('dia')
  })
}
