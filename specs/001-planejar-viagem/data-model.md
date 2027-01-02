# Modelo de dados

Tudo vive no aparelho. Datas são locais, no formato `AAAA-MM-DD`, sem hora nem fuso.

## Viagem

| Campo | Conteúdo | Regra |
|---|---|---|
| `versao` | número do formato | hoje, 1; formato desconhecido não é aberto |
| `id` | identificador gerado no aparelho | único |
| `destino` | Destino | obrigatório |
| `inicio` | data | válida; inicial: hoje + 30 dias |
| `dias` | número | 1 a 14; inicial: 3 (FR-020) |
| `companhia` | `sozinho`, `familia`, `romantico`, `amigos`, `negocios` | inicial: `amigos` |
| `interesses` | lista de categorias | ao menos uma; inicial: todas |
| `orcamento` | `economico`, `padrao`, `semLimite` | inicial: `semLimite` |
| `lugares` | lugares encontrados na fonte pública | guardados na viagem (FR-027) |
| `idiomaLugares` | idioma dos textos em `lugares` | `en`, `pt`, `es` |
| `votos` | lista de Voto, na ordem | um por lugar |
| `roteiro` | Roteiro ou vazio | criado ao gerar |
| `nota` | texto livre | nunca traduzido |
| `tarefas` | lista de texto e feito/não feito | texto da pessoa nunca é traduzido |

## Destino

`idGeonames`, `nome`, `estado` (pode faltar), `pais`, `codigoPais` (2 letras), `lat`, `lng`. `codigoPais = BR` liga os recursos do Brasil.

## Lugar

| Campo | Conteúdo | Regra |
|---|---|---|
| `id` | `Q...` da Wikidata ou identificador do catálogo | único na viagem |
| `origem` | `catalogo` ou `wikidata` | |
| `nome`, `nomePt` | nome no idioma e em português (primeiro o do Brasil) | sem `nomePt`, vale `nome` (FR-035) |
| `tipo`, `categorias` | tipo do lugar e interesses | tipo desconhecido fica fora do baralho |
| `lat`, `lng` | localização | obrigatória |
| `descricao`, `dica` | textos | `dica` só no catálogo |
| `paginaTexto` | artigo da Wikipédia de onde vem o resumo | endereço `https` da Wikipédia; ausente quando não há artigo |
| `preco` | 0 a 3 ou ausente | ausente aparece como "não informado" (FR-008) |
| `duracaoMin` | minutos de visita | estimativa por tipo quando a fonte não informa |
| `fotos` | endereço, autor, licença e página da fonte | `https` e domínio da Wikimedia, ou arquivo do próprio app |

## Voto

`lugarId` e `valor` (`quero` ou `passo`). Match é um voto `quero`. Desfazer remove o último da lista (FR-005).

## Roteiro

- `dias`: lista de Dia; cada Dia tem `paradas`, em ordem.
- **Parada**: `lugarId` e `origem` (`match` ou `sugestao`). Horários não são guardados: são recalculados a partir da ordem.
- "Ficaram de fora" não é guardado: são os matches que não estão em nenhum dia. Assim, a lista nunca fica errada (FR-011).
- `sobras` (pode faltar): sugestões que perderam o lugar quando a viagem encurtou. Aparecem em "Ficaram de fora" depois dos matches (FR-023).
- `ajustado` (pode faltar): a pessoa mexeu à mão. Refazer o roteiro pede confirmação.

## Mudanças de estado

```text
sem voto ──quero──▶ match ──gerar──▶ no roteiro ou ficou de fora
    ▲                 │
    └────desfazer─────┘
sem voto ──passo──▶ recusado (não entra em roteiro gerado)
```

- Remover uma parada do roteiro não desfaz o match: ele vai para "Ficaram de fora".
- Desfazer um match também o tira do roteiro.
- Reduzir os dias redistribui as paradas dos dias retirados; o que não couber vai para "Ficaram de fora".
- Excluir uma viagem a mantém na memória enquanto o aviso com "Desfazer" estiver na tela.
