import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { lugaresGravados, semLugares, simularServicos } from '../apoio/servicos'

const cartao = (page: Page) => page.getByTestId('cartao')
const nomeDoCartao = (page: Page) => cartao(page).getByRole('heading').innerText()
const aba = (page: Page, nome: string) => page.getByRole('navigation', { name: 'Main sections' }).getByRole('button', { name: nome })

async function escolher(page: Page, busca: string, opcao: string) {
  await page.getByRole('combobox', { name: 'Search by name' }).fill(busca)
  await page.getByRole('option', { name: opcao, exact: true }).click()
}
async function irParaOuroPreto(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: /^Country/ }).click()
  await escolher(page, 'braz', 'Brazil')
  await escolher(page, 'minas', 'Minas Gerais')
  await escolher(page, 'ouro preto', 'Ouro Preto')
}
async function irParaORio(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: /^Rio de Janeiro/ }).click()
  await expect(cartao(page)).toBeVisible()
}

test('SC-001: três escolhas, e o primeiro cartão aparece', async ({ page }) => {
  const barrados = await simularServicos(page)
  await irParaOuroPreto(page)
  await expect(cartao(page)).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Places in Ouro Preto' })).toBeAttached()
  expect(barrados).toEqual([])
})

test('FR-001: escolha só com o teclado, e busca sem acento', async ({ page }) => {
  await simularServicos(page)
  await page.goto('/')
  await page.getByRole('button', { name: /^Country/ }).press('Enter')
  const busca = page.getByRole('combobox', { name: 'Search by name' })
  for (const [texto, opcao] of [['brazil', 'Brazil'], ['sao paulo', 'São Paulo'], ['sao jose dos campos', 'São José dos Campos']] as const) {
    await busca.fill(texto)
    await expect(page.getByRole('option', { name: opcao, exact: true })).toBeVisible()
    await busca.press('ArrowDown')
    await busca.press('Enter')
  }
  await expect(page.getByRole('heading', { name: 'Places in São José dos Campos' })).toBeAttached()
})

test('caso de borda: país sem estados vai direto para a cidade', async ({ page }) => {
  await simularServicos(page)
  await page.goto('/')
  await page.getByRole('button', { name: /^Country/ }).click()
  await escolher(page, 'singapore', 'Singapore')
  await expect(page.getByRole('heading', { name: 'Choose a city' })).toBeVisible()
})

test('FR-004: vota por botão, por gesto e por teclado', async ({ page }) => {
  await simularServicos(page)
  await irParaORio(page)
  const nomes: string[] = []
  const votou = async () => expect.poll(() => nomeDoCartao(page)).not.toBe(nomes.at(-1))

  nomes.push(await nomeDoCartao(page))
  await page.getByRole('button', { name: 'Want to go', exact: true }).click()
  await page.getByRole('button', { name: 'Keep swiping' }).click()
  await votou()

  nomes.push(await nomeDoCartao(page))
  const caixa = (await cartao(page).boundingBox())!
  const meio = { x: caixa.x + caixa.width / 2, y: caixa.y + caixa.height / 2 }
  await page.mouse.move(meio.x, meio.y)
  await page.mouse.down()
  await page.mouse.move(meio.x + 160, meio.y, { steps: 6 })
  await page.mouse.up()
  await votou()

  nomes.push(await nomeDoCartao(page))
  await page.mouse.move(meio.x, meio.y)
  await page.mouse.down()
  await page.mouse.move(meio.x - 160, meio.y, { steps: 6 })
  await page.mouse.up()
  await votou()

  nomes.push(await nomeDoCartao(page))
  await page.keyboard.press('ArrowRight')
  await votou()
  nomes.push(await nomeDoCartao(page))
  await page.keyboard.press('ArrowLeft')
  await votou()

  await aba(page, 'Matches').click()
  await expect(page.getByTestId('match')).toHaveCount(3)
  for (const i of [0, 1, 3]) await expect(page.getByRole('button', { name: nomes[i]!, exact: true })).toBeVisible()
})

test('arrastar pouco não vota', async ({ page }) => {
  await simularServicos(page)
  await irParaORio(page)
  const nome = await nomeDoCartao(page)
  const c = (await cartao(page).boundingBox())!
  await page.mouse.move(c.x + 150, c.y + 200)
  await page.mouse.down()
  await page.mouse.move(c.x + 190, c.y + 200, { steps: 4 })
  await page.mouse.up()
  await expect(page.getByRole('button', { name: 'Undo last vote' })).toBeDisabled()
  expect(await nomeDoCartao(page)).toBe(nome)
})

test('FR-005: desfazer traz o mesmo lugar de volta ao topo', async ({ page }) => {
  await simularServicos(page)
  await irParaORio(page)
  const primeiro = await nomeDoCartao(page)
  await page.getByRole('button', { name: 'Pass', exact: true }).click()
  await expect.poll(() => nomeDoCartao(page)).not.toBe(primeiro)
  await page.getByRole('button', { name: 'Undo last vote' }).click()
  await expect.poll(() => nomeDoCartao(page)).toBe(primeiro)
  await expect(page.getByRole('button', { name: 'Undo last vote' })).toBeDisabled()
})

test('FR-008 e FR-040: detalhes com preço não informado e crédito das fotos', async ({ page }) => {
  await simularServicos(page)
  await irParaOuroPreto(page)
  await page.getByRole('button', { name: 'Details' }).click()
  const painel = page.getByRole('dialog')
  await expect(painel.getByText('Price not informed')).toBeVisible()
  await expect(painel.getByRole('link', { name: /Wikimedia Commons/ }).first()).toHaveAttribute('href', /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/)
  await page.keyboard.press('Escape')
  await expect(painel).toBeHidden()
  await expect(page.getByRole('button', { name: 'Details' })).toBeFocused()
})

test('FR-043: o botão voltar do celular fecha os detalhes e depois volta de tela', async ({ page }) => {
  await simularServicos(page)
  await irParaORio(page)
  await page.getByRole('button', { name: 'Details' }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.goBack()
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(cartao(page)).toBeVisible()
  await page.goBack()
  await expect(page.getByRole('heading', { name: 'Match with your next destination' })).toBeVisible()
})

test('FR-044: o primeiro match é comemorado; o segundo, não', async ({ page }) => {
  await simularServicos(page)
  await irParaORio(page)
  const nome = await nomeDoCartao(page)
  await page.getByRole('button', { name: 'Want to go', exact: true }).click()
  await expect(page.getByRole('dialog', { name: 'It’s a match!' })).toContainText(nome)
  await page.getByRole('button', { name: 'Keep swiping' }).click()
  await page.getByRole('button', { name: 'Want to go', exact: true }).click()
  await expect.poll(() => nomeDoCartao(page)).not.toBe(nome)
  await expect(page.getByRole('dialog')).toBeHidden()
})

test('FR-010: desfazer um match tira da grade, com "Undo" no aviso', async ({ page }) => {
  await simularServicos(page)
  await irParaORio(page)
  const nome = await nomeDoCartao(page)
  await page.getByRole('button', { name: 'Want to go', exact: true }).click()
  await page.getByRole('button', { name: 'See my matches' }).click()
  await page.getByRole('button', { name: `Remove ${nome} from matches` }).click()
  await expect(page.getByTestId('match')).toHaveCount(0)
  await page.getByRole('status').getByRole('button', { name: 'Undo' }).click()
  await expect(page.getByTestId('match')).toHaveCount(1)
})

test('FR-026: recarregar a página não perde votos', async ({ page }) => {
  await simularServicos(page)
  await irParaORio(page)
  await page.getByRole('button', { name: 'Want to go', exact: true }).click()
  await page.getByRole('button', { name: 'Keep swiping' }).click()
  const nome = await nomeDoCartao(page)
  await page.reload()
  await expect.poll(() => nomeDoCartao(page)).toBe(nome)
  await aba(page, 'Matches').click()
  await expect(page.getByTestId('match')).toHaveCount(1)
})

test('caso de borda: navegador que bloqueia o armazenamento funciona e avisa', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', { get: () => { throw new DOMException('bloqueado', 'SecurityError') } }))
  await simularServicos(page)
  await irParaORio(page)
  await page.getByRole('button', { name: 'Pass', exact: true }).click()
  await expect(page.getByText('This browser is not saving data.', { exact: false })).toBeVisible()
  await expect(cartao(page)).toBeVisible()
})

test('caso de borda: cidade sem lugares avisa e oferece outra', async ({ page }) => {
  await simularServicos(page, { lugares: (r) => r.fulfill(semLugares()) })
  await irParaOuroPreto(page)
  await expect(page.getByRole('heading', { name: 'No places found here' })).toBeVisible()
  await page.getByRole('button', { name: 'Choose another city' }).click()
  await expect(page.getByRole('button', { name: /^Country/ })).toBeVisible()
})

test('caso de borda: fonte fora do ar avisa, e "Try again" resolve', async ({ page }) => {
  let noAr = false
  await simularServicos(page, { lugares: (r) => (noAr ? r.fulfill(lugaresGravados()) : r.fulfill({ status: 500, body: 'x', headers: { 'access-control-allow-origin': '*' } })) })
  await irParaOuroPreto(page)
  await expect(page.getByRole('heading', { name: 'The places did not load' })).toBeVisible()
  noAr = true
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(cartao(page)).toBeVisible()
})

test('caso de borda: com a fonte fora do ar, as quatro cidades do catálogo funcionam', async ({ page }) => {
  await simularServicos(page, { lugares: (r) => r.fulfill({ status: 500, body: 'x', headers: { 'access-control-allow-origin': '*' } }) })
  await irParaORio(page)
  await page.getByRole('button', { name: 'Pass', exact: true }).click()
  await expect(cartao(page)).toBeVisible()
})

test('caso de borda: foto que não carrega deixa o cartão utilizável', async ({ page }) => {
  await simularServicos(page, { foto: (r) => r.abort() })
  await irParaOuroPreto(page)
  await expect(cartao(page).getByText('No photo')).toBeVisible()
  expect(await nomeDoCartao(page)).not.toBe('')
  await page.getByRole('button', { name: 'Want to go', exact: true }).click()
  await expect(page.getByRole('dialog', { name: 'It’s a match!' })).toBeVisible()
})

test('fim do baralho: avisa e mostra os matches', async ({ page }) => {
  await simularServicos(page)
  await irParaOuroPreto(page)
  await expect(cartao(page)).toBeVisible()
  const fim = page.getByRole('heading', { name: 'You have seen it all' })
  for (let i = 0; i < 60 && !(await fim.isVisible()); i++) await page.keyboard.press('ArrowLeft')
  await expect(fim).toBeVisible()
})

for (const tema of ['light', 'dark'] as const) {
  test(`FR-041: sem falha automática de acessibilidade nem rolagem lateral, tema ${tema}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: tema, reducedMotion: 'reduce' })
    await simularServicos(page)
    await page.goto('/')
    const conferir = async (onde: string) => {
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
      expect(violations.map((v) => `${onde}: ${v.id} ${v.nodes[0]?.html}`)).toEqual([])
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), onde).toBeLessThanOrEqual(0)
    }
    await expect(page.getByRole('button', { name: /^Country/ })).toBeVisible()
    await conferir('início')
    await page.getByRole('button', { name: /^Country/ }).click()
    await expect(page.getByRole('option').first()).toBeVisible()
    await conferir('lista')
    await page.keyboard.press('Escape')
    await page.getByRole('button', { name: /^Rio de Janeiro/ }).click()
    await expect(cartao(page)).toBeVisible()
    await conferir('cartão')
    await page.getByRole('button', { name: 'Details' }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await conferir('detalhes')
    await page.keyboard.press('Escape')
    await page.getByRole('button', { name: 'Want to go', exact: true }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await conferir('match')
    await page.getByRole('button', { name: 'See my matches' }).click()
    await expect(page.getByTestId('match')).toHaveCount(1)
    await conferir('matches')
  })
}

test('revisão: se a tabela de tipos não carregar, "Tentar de novo" resolve', async ({ page }) => {
  await simularServicos(page)
  let cortes = 0
  await page.route(/\/assets\/tipos-.*\.js/, (r) => (cortes++ === 0 ? r.abort() : r.continue()))
  await irParaOuroPreto(page)
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(cartao(page)).toBeVisible()
  expect(cortes).toBeGreaterThan(1)
})
