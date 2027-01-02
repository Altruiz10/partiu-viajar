import { expect, test } from '@playwright/test'
import { gerar, votarNoRio } from '../apoio/passos'
import { simularServicos } from '../apoio/servicos'

test.use({ serviceWorkers: 'allow' })

test('FR-038 e SC-008: depois da primeira visita, o app e a viagem salva abrem sem internet', async ({ page, context }) => {
  await simularServicos(page)
  await votarNoRio(page, 5)
  await gerar(page)
  await page.evaluate(() => navigator.serviceWorker.ready)
  await context.setOffline(true)
  for (let i = 0; i < 5; i++) {
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Match with your next destination' })).toBeVisible()
  }
  await page.getByTestId('viagem').getByRole('button', { name: /^Rio de Janeiro/ }).click()
  await expect(page.getByRole('heading', { name: 'Your 3 days in Rio de Janeiro' })).toBeVisible()
  await page.getByRole('button', { name: /^Day 1/ }).first().click()
  await expect(page.getByTestId('parada').first()).toContainText('9:00 AM')
  await expect(page.getByTestId('mapa-simples')).toBeVisible()
})

test('FR-038: a lista de países já aberta continua disponível sem internet', async ({ page, context }) => {
  await simularServicos(page)
  await page.goto('/')
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.reload()
  await page.getByRole('button', { name: /^Country/ }).click()
  await expect(page.getByRole('option', { name: 'Brazil' }).or(page.getByText(/^Showing/)).first()).toBeVisible()
  await context.setOffline(true)
  await page.goto('/')
  await page.getByRole('button', { name: /^Country/ }).click()
  await page.getByRole('combobox').fill('bra')
  await expect(page.getByRole('option', { name: 'Brazil' })).toBeVisible()
})
