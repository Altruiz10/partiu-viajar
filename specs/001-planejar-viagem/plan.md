# Implementation Plan: Planejar uma viagem deslizando lugares

**Branch**: `claude/project-thread-0l434p` | **Date**: 2026-12-31 | **Spec**: [spec.md](./spec.md)

## Summary

Um site estático, instalável no celular, em que tudo acontece no aparelho da pessoa. Ela escolhe a cidade, desliza lugares vindos de
fontes públicas (Wikidata, Wikipédia e Wikimedia Commons) e recebe um roteiro calculado por regras próprias, sem servidor, sem conta
e sem IA. As decisões e os testes que as sustentam estão em [research.md](./research.md).

## Technical Context

**Language/Version**: TypeScript 6.0.3, Node 22 para montar o site

**Primary Dependencies**: React 19.3, Leaflet 1.9.4 (mapa), lucide-react (ícones), Figtree (fonte, embarcada), vite-plugin-pwa 2.0 (instalação)

**Storage**: `localStorage` do navegador ([contrato](./contracts/armazenamento.md))

**Testing**: Vitest 5.1, fast-check 5.0, Playwright 1.66 e axe-core 4.14

**Target Platform**: navegadores atuais de celular (Chrome no Android, Safari no iPhone); funciona também no computador

**Project Type**: aplicativo web de página única, estático

**Performance Goals**: roteiro de 14 dias em até 1 s em celular intermediário (SC-004); primeiro cartão em até 10 s em 4G (SC-005)

**Constraints**: sem servidor, sem chave de acesso, sem medição de uso; abre sem internet após a primeira visita; 360 px; WCAG 2.2 AA

**Scale/Scope**: 46 requisitos, cerca de 10 telas, 3 idiomas, 238 países, 83 lugares de catálogo próprio

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio | Antes da pesquisa | Depois do desenho | Como o plano cumpre |
|---|---|---|---|
| I. Primeiro o documento | Passa | Passa | nenhum código escrito até aqui; tarefas só depois da aprovação deste plano |
| II. Regra com teste | Passa | Passa | cada FR vira teste com o código no nome; testes escritos antes, em envio separado, para mostrar a falha |
| III. Nada some, nada é inventado | Passa | Passa após ajuste | a pesquisa achou a limpeza de 7 dias do Safari; entrou o FR-046 |
| IV. Dados da pessoa | Passa | Passa | sem servidor nem medição; lista fechada de endereços externos |
| V. Celular, todos, rua | Passa | Passa | testes em 360 px, teclado e axe-core; leitor de tela conferido à mão |
| VI. O mais simples | Passa | Passa | 5 dependências no app, cada uma justificada abaixo |
| VII. Caso contado | Passa | Passa | diário e telas em `docs/caso/` a cada história |

Nenhuma violação a justificar.

### Dependências que vão para o app

| Dependência | Por que entra | Sem ela |
|---|---|---|
| React (com React DOM) | telas com muito estado; igual à primeira versão | reescrever à mão a atualização de tela |
| Leaflet | mapa com gesto e zoom | semanas para refazer mapa |
| lucide-react | ícones coerentes, só os usados entram | desenhar cerca de 40 ícones |
| Figtree | aparência própria e igual em todo aparelho, sem chamar o Google | fonte diferente em cada aparelho |
| vite-plugin-pwa | instalação e uso sem internet | atualização do app escrita à mão, fácil de errar |

## Project Structure

### Documentation (this feature)

```text
specs/001-planejar-viagem/
├── spec.md
├── plan.md              # este arquivo
├── research.md          # decisões e testes
├── data-model.md        # viagem, lugar, voto, roteiro
├── quickstart.md        # como validar
├── contracts/
│   ├── fontes-externas.md
│   └── armazenamento.md
├── checklists/requirements.md
└── tasks.md             # próxima etapa: /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── dominio/      # regras puras: baralho, roteiro, datas, distância, rota
├── dados/        # catálogo das 4 cidades, tipos de lugar, guia do Brasil, frases
├── idiomas/      # en, pt, es
├── servicos/     # busca de lugares, armazenamento, voz, instalação
└── telas/        # componentes e estilo
scripts/          # geram a lista de cidades e a tabela de tipos
public/           # ícones e fotos do catálogo
tests/
├── unidade/      # regras, com fast-check no roteiro
└── navegador/    # Playwright e axe-core, com serviços simulados
docs/caso/        # diário e telas para a revista
.github/workflows/ # verificação a cada envio
```

**Structure Decision**: um projeto só, sem servidor. A dependência aponta para dentro: `telas` usa `servicos`, `idiomas`, `dados` e `dominio`;
`dominio` não conhece navegador nem React. Uma regra do verificador de código barra a importação no sentido contrário.

## Ordem de construção

Cada história é entregue, mostrada e aprovada antes da seguinte.

1. **Base**: projeto, verificação automática, lista de cidades, tabela de tipos e catálogo trazido da primeira versão.
2. **História 1**: escolher a cidade e deslizar.
3. **História 2**: roteiro por dia e mapa. Aqui o app já serve para viajar.
4. **História 3**: ajustar, guardar e abrir sem internet.
5. **História 4**: três idiomas. Os textos já nascem nos dicionários; a troca e a tradução dos lugares entram aqui.
6. **História 5**: Brasil. O guia é conferido na fonte, assunto por assunto, e a dica de tomada e voltagem passa pela revisão do Ruiz.
7. **História 6**: instalação.
8. **Fechamento**: acessibilidade, desempenho e publicação, com o aval do Ruiz.

## Riscos

| Risco | O que fazer |
|---|---|
| Wikidata fora do ar ou lenta | mensagem clara, tentar de novo, resultado guardado na viagem |
| Muitos usuários no mapa público do OpenStreetMap | trocar por fornecedor contratado; muda um endereço |
| Safari apagar viagens após 7 dias sem uso | aviso do FR-046 e incentivo a instalar |
| Catálogo próprio envelhecer | data do catálogo visível e aviso para confirmar no site oficial |

## Complexity Tracking

Sem violações.
