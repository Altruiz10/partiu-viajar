---

description: "Lista de tarefas do Partiu Viajar"
---

# Tasks: Planejar uma viagem deslizando lugares

**Input**: Design documents from `/specs/001-planejar-viagem/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: obrigatórios. O princípio II da constituição manda escrever o teste antes do código e vê-lo falhar.

**Organization**: as tarefas estão agrupadas por história, para cada uma ser construída, testada e mostrada ao Ruiz sozinha.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: pode ser feita em paralelo (arquivos diferentes, sem depender de tarefa em aberto)
- **[Story]**: história da especificação a que pertence (US1 a US6)
- Os códigos FR e SC apontam para a [especificação](./spec.md)

## Em toda história

- Os testes entram em um envio próprio, falhando, antes do código que os faz passar.
- Nome de teste de regra começa com o código do requisito, por exemplo `FR-011: todo match fica em um dia ou de fora`.
- Todo texto de tela nasce nos três dicionários de `src/idiomas/`.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: criar o projeto e a verificação automática

- [X] T001 Criar o projeto em `package.json`, `package-lock.json`, `index.html`, `vite.config.ts` e `src/main.tsx`, com as versões do plan.md e os comandos `dev`, `check` e `test:e2e` do quickstart.md
- [X] T002 [P] Configurar o TypeScript em modo estrito em `tsconfig.json`
- [X] T003 [P] Configurar o verificador de código em `eslint.config.js`, com a regra que impede `src/dominio/` de importar telas, serviços ou React
- [X] T004 [P] Configurar os testes de regra em `vitest.config.ts` e os de navegador em `playwright.config.ts` (360 px de largura e computador)
- [X] T005 Criar a verificação a cada envio em `.github/workflows/verificar.yml`, com `check` e `test:e2e`

**Checkpoint**: um site vazio abre, e a verificação passa no GitHub

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: o que todas as histórias usam

**⚠️ CRITICAL**: nenhuma história começa antes do fim desta fase

- [X] T006 Definir os tipos Viagem, Destino, Lugar, Voto, Roteiro e Parada em `src/dominio/tipos.ts`, conforme data-model.md
- [X] T007 [P] Escrever os testes que falham do catálogo em `tests/unidade/catalogo.test.ts`: 83 lugares com textos nos três idiomas, crédito em toda foto e 10 lugares marcados sem foto (FR-006, FR-009, FR-040)
- [X] T008 [P] Escrever os testes que falham do armazenamento em `tests/unidade/armazenamento.test.ts`: registro corrompido, falta de espaço e bloqueio (FR-026, FR-042, contracts/armazenamento.md)
- [X] T009 [P] Escrever os testes que falham de datas em `tests/unidade/datas.test.ts`: virada de mês e de ano e horário de verão (casos de borda)
- [X] T010 [P] Escrever o teste que falha dos dicionários em `tests/unidade/idiomas.test.ts`: nenhum texto vazio ou faltando (FR-029, SC-007)
- [X] T011 Trazer os lugares, dicas, fotos e créditos da primeira versão para `src/dados/catalogo/` e `public/fotos/`, e declarar no diário `docs/caso/diario.md` (FR-009); regras em data-model.md: `Lugar.id`, `Lugar.origem`, `Lugar.lat`, `Lugar.lng`, `Lugar.fotos`, `Lugar.preco`, `Lugar.nome`, `Lugar.categorias`, `Lugar.descricao`, `Lugar.dica`
- [X] T012 [P] Criar o gerador da lista de países, estados e cidades em `scripts/gerar-destinos.mjs`, com saída em `public/destinos/` (FR-001); regras em data-model.md: `Destino.estado`, `Destino.codigoPais`
- [X] T013 [P] Criar o gerador da tabela de tipos de lugar em `scripts/gerar-tipos.mjs`, com saída em `src/dados/tipos.json` (FR-006); regras em data-model.md: `Lugar.tipo`
- [X] T014 [P] Implementar as contas de data em `src/dominio/datas.ts`; regras em data-model.md: `Viagem.inicio`
- [X] T015 Implementar o armazenamento validado em `src/servicos/armazenamento.ts` (FR-026, FR-027, FR-042); regras em data-model.md: `Viagem.versao`, `Viagem.id`, `Viagem.inicio`, `Viagem.dias`, `Viagem.companhia`, `Viagem.interesses`, `Viagem.orcamento`, `Viagem.votos`, `Viagem.idiomaLugares`, `Viagem.destino`, `Viagem.lugares`, `Viagem.roteiro`, `Lugar.fotos`
- [X] T016 [P] Criar os dicionários em `src/idiomas/en.ts`, `src/idiomas/pt.ts` e `src/idiomas/es.ts`, com o inglês como molde, e os formatos em `src/idiomas/formatos.ts` (FR-029, FR-031)
- [X] T017 [P] Criar o visual básico em `src/telas/estilo.css`: cores com contraste AA, temas claro e escuro, fonte e foco visível (FR-041, FR-043)
- [X] T018 Criar a estrutura das telas em `src/telas/App.tsx`: abas embaixo, avisos com "Desfazer" e botão voltar do celular (FR-043)

**Checkpoint**: catálogo, cidades, armazenamento e dicionários prontos e testados

---

## Phase 3: User Story 1 - Escolher a cidade e deslizar lugares (Priority: P1) 🎯 MVP

**Goal**: escolher uma cidade, ver cartões e dar match

**Independent Test**: escolher uma cidade, votar em cinco lugares e conferir se os aceitos estão nos matches

### Tests for User Story 1 ⚠️

- [X] T019 [P] [US1] Escrever os testes que falham do baralho em `tests/unidade/baralho.test.ts` (FR-003, FR-005, FR-007, FR-008), com o caso de mudar o filtro sem perder matches
- [X] T020 [P] [US1] Escrever os testes que falham da busca em `tests/unidade/lugares.test.ts`, com respostas gravadas em `tests/apoio/respostas/`: filtro de tipos, 429 com espera, resposta quebrada, foto fora da Wikimedia e autor ausente (FR-006, FR-040, FR-042, contracts/fontes-externas.md)
- [X] T021 [P] [US1] Escrever o teste que falha do caminho no navegador em `tests/navegador/deslizar.spec.ts`: três escolhas, voto por gesto, botão e teclado, desfazer, detalhes, cidade vazia, foto que não carrega e fonte fora do ar (FR-001, FR-002, FR-004, FR-010, FR-044, SC-001)

### Implementation for User Story 1

- [X] T022 [P] [US1] Implementar o baralho em `src/dominio/baralho.ts`: filtro, ordem, limite por tipo, voto e desfazer (FR-003, FR-005, FR-007, FR-008); regras em data-model.md: `Voto.valor`, `Viagem.votos`, `Lugar.preco`
- [X] T023 [P] [US1] Implementar a busca de lugares em `src/servicos/lugares.ts`, conferindo antes os limites de uso da Wikidata (FR-006, FR-009, FR-027, FR-039); regras em data-model.md: `Lugar.id`, `Lugar.nomePt`, `Lugar.duracaoMin`, `Lugar.fotos`, `Lugar.nome`, `Lugar.categorias`, `Lugar.descricao`
- [X] T024 [P] [US1] Criar a tela inicial com país, estado, cidade e os quatro atalhos em `src/telas/Inicio.tsx` (FR-001, FR-002, FR-009); regras em data-model.md: `Destino.estado`
- [X] T025 [P] [US1] Criar o cartão com gesto, botões e teclado em `src/telas/Cartao.tsx`, com a versão ilustrada para lugar sem foto ou foto que não carrega (FR-004, FR-006, FR-043)
- [X] T026 [P] [US1] Criar os detalhes do lugar com preço, dica e créditos em `src/telas/Detalhes.tsx` (FR-008, FR-040)
- [X] T027 [US1] Criar a tela de deslizar em `src/telas/Deslizar.tsx`, com espera, falha, fim do baralho e cidade sem lugares (FR-002, FR-003)
- [X] T028 [US1] Criar a tela do primeiro match em `src/telas/DeuMatch.tsx` e a grade em `src/telas/Matches.tsx` (FR-010, FR-044)
- [X] T029 [US1] Conferir com a Wikidata real em 4 cidades, medir o primeiro cartão com rede 4G simulada (SC-005) e guardar telas e tropeços em `docs/caso/historia-1/`

**Checkpoint**: dá para escolher uma cidade e montar a lista de matches. Entrega ao Ruiz

---

## Phase 4: User Story 2 - Receber o roteiro por dia (Priority: P1)

**Goal**: transformar os matches em dias, com horários e mapa

**Independent Test**: com uma viagem já votada, gerar o roteiro e conferir se todo match está em um dia ou em "Ficaram de fora"

### Tests for User Story 2 ⚠️

- [X] T030 [P] [US2] Escrever os testes que falham do roteiro em `tests/unidade/roteiro.test.ts` (FR-011 a FR-017)
- [X] T031 [P] [US2] Escrever o teste com viagens sorteadas em `tests/unidade/roteiro.propriedades.test.ts`: nenhum match some, nenhum lugar se repete e o resultado se repete (FR-011, FR-012, FR-017, SC-003)
- [X] T032 [P] [US2] Escrever os testes que falham de distância e horário em `tests/unidade/horarios.test.ts` (FR-016, FR-018)
- [X] T033 [P] [US2] Escrever o teste que falha da tela em `tests/navegador/roteiro.spec.ts`: gerar, aviso dos que ficaram de fora, sugestão marcada, mapa e mapa sem rede (FR-011, FR-013, FR-018, FR-019, FR-045)

### Implementation for User Story 2

- [X] T034 [P] [US2] Implementar distância e tempo de deslocamento em `src/dominio/distancia.ts` (FR-018)
- [X] T035 [US2] Implementar a escolha, o agrupamento e a ordem das paradas em `src/dominio/roteiro.ts` (FR-011 a FR-015, FR-017); regras em data-model.md: `Parada.origem`, `Roteiro.dias`, `Viagem.companhia`
- [X] T036 [US2] Implementar horários e pausa de almoço em `src/dominio/horarios.ts` (FR-016, FR-018); regras em data-model.md: `Lugar.duracaoMin`
- [X] T037 [P] [US2] Criar o mapa em `src/telas/Mapa.tsx`, com crédito sempre visível, e o desenho sem rede em `src/telas/MapaSimples.tsx` (FR-019, FR-045)
- [X] T038 [US2] Criar a tela do dia em `src/telas/Dia.tsx` (FR-013, FR-016, FR-018, FR-019)
- [X] T039 [US2] Criar a visão geral em `src/telas/VisaoGeral.tsx`, com mapa de todos os dias, resumo e "Ficaram de fora" (FR-011, FR-045)
- [X] T040 [US2] Medir o roteiro de 14 dias com processador 4 vezes mais lento (SC-004) e guardar telas e tropeços em `docs/caso/historia-2/`

**Checkpoint**: o menor produto que já serve para viajar. Entrega ao Ruiz

---

## Phase 5: User Story 3 - Ajustar e guardar a viagem (Priority: P2)

**Goal**: corrigir o rascunho e reencontrar tudo na volta, mesmo sem internet

**Independent Test**: mover uma parada, reduzir a duração, fechar e reabrir, e conferir que nada sumiu

### Tests for User Story 3 ⚠️

- [X] T041 [P] [US3] Escrever os testes que falham dos ajustes em `tests/unidade/ajustes.test.ts`: mover, remover, adicionar, otimizar e reduzir dias, dia cheio com aviso, também com viagens sorteadas (FR-014, FR-021, FR-022, FR-023)
- [X] T042 [P] [US3] Escrever os testes que falham de feriados, luz do dia e clima em `tests/unidade/contexto.test.ts`, com país sem dado (FR-024)
- [X] T043 [P] [US3] Escrever o teste que falha da tela em `tests/navegador/ajustar.spec.ts`: mover sem gesto, reabrir, excluir e desfazer, refazer com confirmação e copiar (FR-020, FR-021, FR-025, FR-026)
- [X] T044 [P] [US3] Escrever o teste que falha de uso sem internet em `tests/navegador/semInternet.spec.ts`: abrir o app e uma viagem salva (FR-038, SC-008)

### Implementation for User Story 3

- [X] T045 [P] [US3] Implementar os ajustes do roteiro em `src/dominio/ajustes.ts` (FR-021, FR-022, FR-023); regras em data-model.md: `Roteiro.dias`
- [X] T046 [P] [US3] Implementar feriados, luz do dia e clima típico em `src/dominio/contexto.ts` e `src/dados/clima.ts` (FR-024)
- [X] T047 [P] [US3] Criar o editor de datas e preferências em `src/telas/EditarViagem.tsx` (FR-020); regras em data-model.md: `Viagem.inicio`, `Viagem.dias`, `Viagem.companhia`, `Viagem.interesses`, `Viagem.orcamento`
- [X] T048 [P] [US3] Criar o modo de edição do dia em `src/telas/EditarDia.tsx`, com botões para subir, descer, mover, remover e adicionar (FR-021, FR-022)
- [X] T049 [US3] Criar nota e lista de tarefas em `src/telas/Anotacoes.tsx`, e juntar feriados, clima e luz do dia a `src/telas/VisaoGeral.tsx` (FR-024); regras em data-model.md: `Viagem.nota`, `Viagem.tarefas`
- [X] T050 [US3] Criar a lista de viagens em `src/telas/Viagens.tsx`, com excluir e desfazer, e a cópia do roteiro em texto em `src/dominio/textoDoRoteiro.ts` (FR-025, FR-026)
- [X] T051 [US3] Configurar o uso sem internet em `vite.config.ts`: app, fontes, textos e listas já abertas ficam guardados; blocos do mapa, não (FR-038)
- [X] T052 [US3] Guardar telas e tropeços em `docs/caso/historia-3/`

**Checkpoint**: viagem ajustável e guardada. Entrega ao Ruiz

---

## Phase 6: User Story 4 - Usar o app no próprio idioma (Priority: P2)

**Goal**: abrir em inglês e trocar para português ou espanhol na hora

**Independent Test**: criar em inglês, trocar duas vezes e conferir que votos, ordem e anotações não mudaram

### Tests for User Story 4 ⚠️

- [X] T053 [P] [US4] Escrever os testes que falham da tradução de viagem salva em `tests/unidade/traducao.test.ts`: votos, ordem, nota e tarefas iguais; lugar sem texto; sem internet (FR-030, casos de borda)
- [X] T054 [P] [US4] Escrever o teste que falha da troca em `tests/navegador/idioma.spec.ts`: abre em inglês em aparelho português, troca, lembra a escolha e muda datas (FR-028, FR-029, FR-031)

### Implementation for User Story 4

- [X] T055 [P] [US4] Implementar a escolha e a memória do idioma em `src/servicos/idioma.ts` (FR-028)
- [X] T056 [P] [US4] Implementar a tradução dos lugares salvos em `src/servicos/traducao.ts`, com aviso quando faltar rede (FR-030); regras em data-model.md: `Viagem.idiomaLugares`, `Viagem.nota`, `Viagem.tarefas`
- [X] T057 [US4] Criar os botões EN, PT e ES em `src/telas/Idioma.tsx`, na tela inicial e nos ajustes da viagem (FR-028)
- [X] T058 [US4] Guardar as mesmas telas nos três idiomas e os tropeços em `docs/caso/historia-4/`

**Checkpoint**: app completo em três idiomas. Entrega ao Ruiz

---

## Phase 7: User Story 5 - Viajar pelo Brasil com menos sustos (Priority: P3)

**Goal**: guia, rota do dia e tela para o motorista

**Independent Test**: criar uma viagem para cidade brasileira, com o app em inglês, e usar os três recursos

### Tests for User Story 5 ⚠️

- [X] T059 [P] [US5] Escrever os testes que falham da rota em `tests/unidade/rota.test.ts`: 1, 5, 6, 8 e 9 paradas, partes que se emendam e a pé ou de carro (FR-034, contracts/fontes-externas.md)
- [X] T060 [P] [US5] Escrever os testes que falham do guia em `tests/unidade/guia.test.ts`: todos os assuntos nos três idiomas, com fonte e data (FR-032, FR-033)
- [X] T061 [P] [US5] Escrever o teste que falha das telas em `tests/navegador/brasil.spec.ts`: guia sem internet, ausência fora do Brasil, nome em português e aparelho sem voz (FR-032 a FR-035)

### Implementation for User Story 5

- [X] T062 [P] [US5] Implementar os links da rota em `src/dominio/rota.ts` e o botão em `src/telas/Dia.tsx` (FR-034)
- [X] T063 [P] [US5] Conferir cada fato do guia na fonte e escrever os textos em `src/dados/guiaBrasil.ts` (FR-032, FR-033)
- [X] T064 [US5] Enviar ao Ruiz a dica de tomada e voltagem de `src/dados/guiaBrasil.ts` e só mantê-la no app depois da aprovação (FR-033)
- [X] T065 [US5] Criar a tela do guia em `src/telas/GuiaBrasil.tsx` (FR-032, FR-033); regras em data-model.md: `Destino.codigoPais`
- [X] T066 [P] [US5] Criar as frases em `src/dados/frases.ts`, a voz em `src/servicos/voz.ts` e a tela em `src/telas/Motorista.tsx` (FR-035); regras em data-model.md: `Lugar.nomePt`
- [X] T067 [US5] Guardar telas e tropeços em `docs/caso/historia-5/`

**Checkpoint**: recursos do Brasil prontos. Entrega ao Ruiz, com a dica elétrica para revisão

---

## Phase 8: User Story 6 - Instalar o app (Priority: P3)

**Goal**: instalar pelo navegador e abrir pelo ícone, em tela cheia

**Independent Test**: abrir em um celular, seguir o aviso, instalar e abrir pelo ícone

### Tests for User Story 6 ⚠️

- [X] T068 [P] [US6] Escrever os testes que falham de quando avisar em `tests/unidade/instalacao.test.ts`: 7 dias, iPhone, já instalado e Safari sem instalar (FR-036, FR-037, FR-046)

### Implementation for User Story 6

- [X] T069 [P] [US6] Criar os ícones do app em `public/icones/`, com desenho próprio (FR-043)
- [X] T070 [US6] Declarar nome, cores e ícones do app instalado em `vite.config.ts` (FR-036)
- [X] T071 [P] [US6] Implementar as regras do aviso em `src/dominio/instalacao.ts` e o pedido de armazenamento persistente em `src/servicos/instalacao.ts` (FR-036, FR-037, FR-046)
- [X] T072 [US6] Criar o aviso, o botão, o passo a passo e o alerta do Safari em `src/telas/Instalar.tsx` (FR-036, FR-037, FR-046)
- [X] T073 [US6] Guardar telas e tropeços em `docs/caso/historia-6/`

**Checkpoint**: todas as histórias prontas. Entrega ao Ruiz

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: o que vale para o app inteiro, e a publicação

- [X] T074 [P] Verificar todas as telas com axe-core, só com teclado e em 360 px, nos dois temas, em `tests/navegador/acessibilidade.spec.ts` (FR-041, SC-006)
- [X] T075 [P] Limitar os endereços que o app pode acessar em `public/_headers` e testar em `tests/navegador/seguranca.spec.ts` que nenhum outro é chamado e que nada mede uso (FR-039)
- [X] T076 [P] Criar a página de créditos em `src/telas/Creditos.tsx`, com a data do catálogo (FR-040)
- [X] T077 [P] Escrever o `README.md`: o que é, como rodar e como o caso foi construído
- [X] T078 Fazer a revisão de código e de segurança do app inteiro e registrar os achados em `docs/caso/revisao.md`
- [X] T079 Executar o quickstart.md inteiro e registrar o resultado em `docs/caso/validacao.md`, com o que ainda depende de aparelho real (SC-002, FR-035, FR-037)
- [X] T080 Conferir os termos do plano gratuito da Vercel para uso ligado a produto pago e registrar em `docs/caso/validacao.md`
- [ ] T081 Publicar na Cloudflare Pages com o aval do Ruiz e registrar o endereço em `README.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup** → **Foundational** → histórias → **Polish**
- Cada história só começa depois de o Ruiz aprovar a anterior (constituição, princípio I)

### User Story Dependencies

- **US1**: depende só da base
- **US2**: usa os matches da US1; os testes de regra não dependem dela
- **US3**: ajusta o roteiro da US2
- **US4**: depende da base; os textos já nascem traduzidos, e aqui entram a troca e a tradução de viagens salvas
- **US5**: a rota e o motorista usam as paradas da US2; o guia sem internet usa a US3
- **US6**: depende só da base

### Within Each User Story

- Testes escritos e falhando antes do código
- Regras antes de serviços, serviços antes de telas
- Telas e tropeços registrados antes da entrega

### Parallel Opportunities

- As tarefas com [P] de uma mesma fase mexem em arquivos diferentes e não esperam umas pelas outras
- Na prática, um só agente constrói; o [P] serve para juntar tarefas em um mesmo passo

---

## Parallel Example: User Story 1

```text
Juntas, primeiro:  tests/unidade/baralho.test.ts, tests/unidade/lugares.test.ts, tests/navegador/deslizar.spec.ts
Juntas, depois:    src/dominio/baralho.ts, src/servicos/lugares.ts, src/telas/Inicio.tsx, src/telas/Cartao.tsx, src/telas/Detalhes.tsx
```

---

## Implementation Strategy

### MVP First

1. Fases 1 e 2: projeto e base
2. Fase 3: US1. Parar e mostrar ao Ruiz
3. Fase 4: US2. A partir daqui o app já serve para viajar

### Incremental Delivery

US3, US4, US5 e US6, uma por vez, cada uma com seu pull request, suas telas e a aprovação do Ruiz. A publicação para o público fica para o fim.

---

## Notes

- Uma tarefa só é marcada como feita com o teste passando
- Um envio por tarefa ou por grupo pequeno de tarefas
- Teste que falha não é alterado para passar; se ele parece errado, a especificação é revista primeiro
