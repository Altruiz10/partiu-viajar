import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { aba, gerar, votarNoRio } from '../apoio/passos'
import { simularServicos } from '../apoio/servicos'

async function comRoteiro(page: Page, votos = 6) {
  await simularServicos(page)
  await votarNoRio(page, votos)
  await gerar(page)
}
const abrirDia = (page: Page, n: number) => page.getByRole('button', { name: new RegExp(`^Day ${n}`) }).first().click()
const nomes = (page: Page) => page.getByTestId('editavel').locator('strong').allInnerTexts()
const botao = (page: Page, name: string | RegExp) => page.getByRole('button', { name })

test('FR-021: muda a ordem, o dia e a lista de paradas só com botões, pelo teclado', async ({ page }) => {
  await comRoteiro(page)
  await abrirDia(page, 1)
  await botao(page, 'Edit day').press('Enter')
  const antes = await nomes(page)
  await botao(page, `Move ${antes[0]} down`).press('Enter')
  expect(await nomes(page)).toEqual([antes[1], antes[0], ...antes.slice(2)])
  await expect(botao(page, `Move ${antes[0]} down`)).toBeFocused()

  await botao(page, `Move ${antes[0]} to another day`).press('Enter')
  await page.getByRole('dialog').getByRole('button', { name: /^Day 2/ }).press('Enter')
  await expect(page.getByTestId('editavel')).toHaveCount(antes.length - 1)
  await botao(page, `Remove ${antes[1]}`).press('Enter')
  await expect(page.getByTestId('editavel')).toHaveCount(antes.length - 2)
  await botao(page, 'Undo').press('Enter')
  await expect(page.getByTestId('editavel')).toHaveCount(antes.length - 1)
  await botao(page, 'Done').press('Enter')
  await expect(page.getByTestId('parada').first()).toContainText('9:00 AM')

  await abrirDia(page, 2)
  await expect(page.getByTestId('parada').filter({ hasText: antes[0]! })).toHaveCount(1)
})

test('FR-014 e FR-021: adiciona um lugar, passa do limite com aviso de dia cheio e otimiza', async ({ page }) => {
  await comRoteiro(page)
  await abrirDia(page, 2)
  await botao(page, 'Edit day').click()
  let n = await page.getByTestId('editavel').count()
  while (n < 6) {
    await botao(page, 'Add a place').click()
    await page.getByRole('dialog').getByTestId('opcao').first().getByRole('button').click()
    await expect(page.getByTestId('editavel')).toHaveCount(++n)
  }
  await expect(page.getByText('Full day', { exact: false })).toBeVisible()
  await botao(page, 'Optimize order').click()
  await expect(page.getByTestId('editavel')).toHaveCount(6)
})

test('FR-020 e FR-023: reduz de 3 dias para 1 sem perder nenhum match, e a mudança fica guardada', async ({ page }) => {
  await comRoteiro(page, 8)
  await botao(page, 'Edit trip').click()
  const painel = page.getByRole('dialog')
  await painel.getByLabel('Start date').fill('2027-12-24')
  await painel.getByRole('button', { name: 'Fewer days' }).click()
  await painel.getByRole('button', { name: 'Fewer days' }).click()
  await expect(painel.getByRole('button', { name: 'Fewer days' })).toBeDisabled()
  await painel.getByRole('radio', { name: 'Family' }).check()
  await painel.getByRole('button', { name: 'Save changes' }).click()
  await expect(page.getByRole('heading', { name: 'Your day in Rio de Janeiro' })).toBeVisible()
  await page.reload()
  await expect(page.getByTestId('dia')).toHaveCount(1)
  await expect(page.getByTestId('dia')).toContainText('Dec 24')
  await expect(page.getByTestId('fora').first()).toBeVisible()
})

test('caso de borda: refazer depois de ajustar pede confirmação', async ({ page }) => {
  await comRoteiro(page)
  await abrirDia(page, 1)
  await botao(page, 'Edit day').click()
  const [primeira] = await nomes(page)
  await botao(page, `Remove ${primeira}`).click()
  await botao(page, 'Done').click()
  await botao(page, 'Overview').click()
  await botao(page, 'Rebuild itinerary').click()
  await botao(page, 'Keep my changes').click()
  await expect(page.getByTestId('fora')).toHaveCount(1)
  await botao(page, 'Rebuild itinerary').click()
  await botao(page, 'Rebuild anyway').click()
  await expect(page.getByTestId('fora')).toHaveCount(0)
})

test('FR-024: luz do dia, clima, feriado, nota e tarefas aparecem e ficam guardados', async ({ page }) => {
  await comRoteiro(page)
  await botao(page, 'Edit trip').click()
  await page.getByLabel('Start date').fill('2027-12-24')
  await botao(page, 'Save changes').click()
  await expect(page.getByText(/of daylight/)).toBeVisible()
  await expect(page.getByText(/30 °C/)).toBeVisible()
  await expect(page.getByText('Christmas Day').first()).toBeVisible()
  await page.getByLabel('Notes').fill('Chegar às 14h')
  await page.getByLabel('New item').fill('Passaporte')
  await page.getByLabel('New item').press('Enter')
  await page.getByRole('checkbox', { name: 'Passaporte' }).check()
  await page.reload()
  await expect(page.getByLabel('Notes')).toHaveValue('Chegar às 14h')
  await expect(page.getByRole('checkbox', { name: 'Passaporte' })).toBeChecked()
  await botao(page, 'Remove Passaporte').click()
  await expect(page.getByRole('checkbox')).toHaveCount(0)
})

test('FR-025: copia o roteiro como texto', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await comRoteiro(page)
  await botao(page, 'Copy itinerary').click()
  await expect(page.getByText('Itinerary copied.')).toBeVisible()
  const texto = await page.evaluate(() => navigator.clipboard.readText())
  expect(texto).toMatch(/Rio de Janeiro[\s\S]*Day 1[\s\S]*9:00 AM[\s\S]*Day 3[\s\S]*estimates/)
})

test('FR-026: várias viagens; excluir tem desfazer, e a viagem volta inteira', async ({ page }) => {
  await comRoteiro(page)
  await aba(page, 'Home').click()
  await page.getByRole('button', { name: /^Paris/ }).click()
  await expect(page.getByTestId('cartao')).toBeVisible()
  await aba(page, 'Home').click()
  await expect(page.getByTestId('viagem')).toHaveCount(2)
  await botao(page, 'Delete trip to Rio de Janeiro').click()
  await expect(page.getByTestId('viagem')).toHaveCount(1)
  await botao(page, 'Undo').click()
  await expect(page.getByTestId('viagem')).toHaveCount(2)
  await page.getByTestId('viagem').filter({ hasText: 'Rio de Janeiro' }).getByRole('button', { name: /^Rio de Janeiro/ }).click()
  await expect(page.getByRole('heading', { name: 'Your 3 days in Rio de Janeiro' })).toBeVisible()
})

for (const tema of ['light', 'dark'] as const) {
  test(`FR-041: telas de ajuste sem falha automática de acessibilidade, tema ${tema}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: tema, reducedMotion: 'reduce' })
    const conferir = async (onde: string) => {
      // No fim da página, para a barra de abas não cobrir metade de um botão e falsear o tamanho dele.
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
      expect(violations.map((v) => `${onde}: ${v.id} ${v.nodes[0]?.target}`)).toEqual([])
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), onde).toBe(true)
    }
    await comRoteiro(page, 17)
    await page.getByLabel('New item').fill('Passaporte')
    await page.getByLabel('New item').press('Enter')
    await conferir('visão geral')
    await botao(page, 'Edit trip').click()
    await conferir('editar viagem')
    await page.keyboard.press('Escape')
    await abrirDia(page, 1)
    await botao(page, 'Edit day').click()
    await conferir('editar dia')
    await botao(page, 'Add a place').click()
    await conferir('adicionar')
    await page.keyboard.press('Escape')
    await aba(page, 'Home').click()
    await conferir('minhas viagens')
  })
}
