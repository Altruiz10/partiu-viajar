import { expect, test, type Page } from '@playwright/test'
import { gerar, votarNoRio } from '../apoio/passos'
import { simularServicos } from '../apoio/servicos'

test.use({ serviceWorkers: 'allow' })

test('FR-038 e SC-008: depois da primeira visita, o app e a viagem salva abrem sem internet', async ({ page, context }) => {
  await simularServicos(page)
  await votarNoRio(page, 5)
  await gerar(page)
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.getByRole('button', { name: /^Day 1/ }).first().click()
  const fotos = (p: Page) => p.getByTestId('parada').locator('img')
  const quantas = await fotos(page).count()
  expect(quantas).toBeGreaterThan(0)
  await expect.poll(() => fotos(page).evaluateAll(async (l) => (await Promise.all(l.map((i) => caches.match((i as HTMLImageElement).src)))).every(Boolean))).toBe(true)
  await context.setOffline(true)
  await page.close()
  // Aba nova: recarregar a mesma voltaria direto para o roteiro.
  for (let i = 0; i < 5; i++) {
    const outra = await context.newPage()
    await outra.goto('/')
    await expect(outra.getByRole('heading', { name: 'Match with your next destination' })).toBeVisible()
    await expect(outra.getByTestId('viagem')).toHaveCount(1)
    await outra.close()
  }
  page = await context.newPage()
  await page.goto('/')
  await page.getByTestId('viagem').getByRole('button', { name: /^Rio de Janeiro/ }).click()
  await expect(page.getByRole('heading', { name: 'Your 3 days in Rio de Janeiro' })).toBeVisible()
  await page.getByRole('button', { name: /^Day 1/ }).first().click()
  await expect(page.getByTestId('parada').first()).toContainText('9:00 AM')
  await expect(page.getByTestId('mapa-simples')).toBeVisible()
  await expect(fotos(page)).toHaveCount(quantas)
  await expect.poll(() => fotos(page).evaluateAll((l) => l.every((i) => (i as HTMLImageElement).naturalWidth > 0))).toBe(true)
})

test('FR-038: a lista de países já aberta continua disponível sem internet', async ({ page, context }) => {
  await simularServicos(page)
  await page.goto('/')
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.reload()
  await page.getByRole('button', { name: /^Country/ }).click()
  await expect(page.getByRole('option', { name: 'Brazil' }).or(page.getByText(/^Showing/)).first()).toBeVisible()
  await context.setOffline(true)
  page = await context.newPage()
  await page.goto('/')
  await page.getByRole('button', { name: /^Country/ }).click()
  await page.getByRole('combobox').fill('bra')
  await expect(page.getByRole('option', { name: 'Brazil' })).toBeVisible()
})
