import { expect, type Page } from '@playwright/test'

export const aba = (page: Page, nome: string) => page.getByRole('navigation', { name: 'Main sections' }).getByRole('button', { name: nome })

export async function votarNoRio(page: Page, quantos: number) {
  await page.goto('/')
  await page.getByRole('button', { name: /^Rio de Janeiro/ }).click()
  await expect(page.getByTestId('cartao')).toBeVisible()
  for (let i = 0; i < quantos; i++) {
    await page.getByRole('button', { name: 'Want to go', exact: true }).click()
    if (i === 0) await page.getByRole('button', { name: 'Keep swiping' }).click()
  }
}
export async function gerar(page: Page) {
  await aba(page, 'Itinerary').click()
  await page.getByRole('button', { name: 'Create itinerary' }).click()
  await expect(page.getByRole('heading', { name: 'Your 3 days in Rio de Janeiro' })).toBeVisible()
}
