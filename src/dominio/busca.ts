const simples = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/** Filtra pelo nome, sem ligar para acento e maiúscula. Quem começa com o texto vem antes; no mais, a ordem é mantida. */
export function filtrarPorNome<T extends { nome: string }>(itens: T[], texto: string): T[] {
  const busca = simples(texto.trim())
  if (!busca) return itens
  const comeco: T[] = []
  const meio: T[] = []
  for (const item of itens) {
    const onde = simples(item.nome).indexOf(busca)
    if (onde === 0) comeco.push(item)
    else if (onde > 0) meio.push(item)
  }
  return [...comeco, ...meio]
}
