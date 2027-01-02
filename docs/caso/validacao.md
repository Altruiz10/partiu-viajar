# Validação (T079 e T080, 2027-01-02)

Roteiro executado: [quickstart.md](../../specs/001-planejar-viagem/quickstart.md), em computador, com o navegador Chromium.

## Verificação automática

| Comando | Resultado |
|---|---|
| Código, tipos e montagem | sem erro |
| Testes das regras | 190 passaram |
| Testes no navegador (360 px e computador) | 120 passaram, nenhum pulado |

Um teste era pulado na tela de celular desde a história 1. Passou a rodar nas duas.

## Conferência do roteiro

Os itens 1 a 8 foram conferidos por teste automático no navegador, com respostas gravadas no lugar dos serviços de fora.

| # | Item | Resultado |
|---|---|---|
| 1 | Ouro Preto, primeiro cartão com foto | passa |
| 2 | Votar por gesto, botão e teclado; desfazer | passa |
| 3 | Todo match no roteiro ou em "Ficaram de fora" | passa, também em viagens sorteadas |
| 4 | Mover, reduzir para 1 dia, reabrir | passa |
| 5 | Trocar de idioma | passa |
| 6 | Reabrir sem internet | passa |
| 7 | Rota com 8 paradas em duas partes | passa no link gerado; não aberto no Google Maps |
| 8 | "Mostrar ao motorista" em português | passa |
| 9 | Instalar no Android e no iPhone | **falta: precisa de aparelho** |
| 10 | Leitor de tela | **falta**; teclado e verificação automática passam |

## Busca de verdade na Wikidata (SC-005)

O código de busca do app rodou contra o serviço real, uma vez por cidade, fora do navegador e em rede de servidor:

| Cidade | Tempo | Lugares |
|---|---|---|
| Ouro Preto | 1,0 s | 79 |
| Lisboa | 3,9 s | 80 |
| Kyoto | 0,9 s | 80 |
| Cusco | 0,9 s | 80 |
| Marrakech | 0,5 s | 61 |
| Recife | 0,3 s | 80 |
| Cidade do Cabo | 0,7 s | 80 |
| Praga | 13,9 s | 80 |
| Bonito | 0,2 s | 4 |
| Sydney | 1,5 s | 55 |

Nove de dez ficaram abaixo de 10 s, no limite da meta. Falta medir em 4G, no aparelho. Cidades pequenas podem ter poucos lugares, como Bonito, com 4.

## O que falta conferir

- Em celular de verdade: instalação, link do Google Maps, voz do motorista, busca em 4G.
- Leitor de tela no caminho principal.
- SC-002: uma pessoa que nunca usou o app chegar ao roteiro em 2 minutos.
- Textos em espanhol lidos por quem fala o idioma.
- Resumos da Wikipédia e créditos do Commons com o serviço real: eles recusaram as chamadas deste ambiente, e os testes usam respostas gravadas.

## Hospedagem e termos de uso (T080)

Os [termos](https://vercel.com/legal/terms), seção 4, dizem: "You shall only use the Services under a Hobby plan for your personal or non-commercial use." Eles não definem "comercial".
O app será bônus de um livro pago, então o uso no plano gratuito é duvidoso. [A mesma dúvida](https://community.vercel.com/t/is-the-hobby-plan-allowed-for-a-free-demo-linked-from-a-paid-tutorial/50951),
feita no fórum da Vercel, não tinha resposta da empresa na cópia lida.

| Opção | Custo | Situação |
|---|---|---|
| Vercel Pro | US$ 20 por usuário ao mês | permite uso comercial |
| Cloudflare Pages, gratuito | zero | os limites técnicos atendem; os [termos](https://www.cloudflare.com/terms-update/) que valem a partir de 15/01/2027 não limitam o plano gratuito a uso não comercial (cópia de 01/01/2027) |
| Perguntar à Vercel | zero | depende da resposta |

Decisão do Ruiz em 2027-01-02: **Cloudflare Pages, grátis**.
