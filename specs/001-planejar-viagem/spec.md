# Feature Specification: Planejar uma viagem deslizando lugares

**Feature Branch**: `claude/project-thread-0l434p` (pasta da especificação: `001-planejar-viagem`)

**Created**: 2026-12-31

**Status**: Aprovada pelo Ruiz em 2026-12-31

**Input**: User description: "Partiu Viajar: app web instalável para planejar viagens deslizando lugares, como em um app de encontros. A pessoa escolhe país, estado e cidade, desliza lugares (quero ou passo), vê seus matches e recebe um roteiro por dia, com horários estimados e mapa, que pode ajustar. Abre em inglês, com botões para português e espanhol. Avisa que pode ser instalado. Para viagens no Brasil: guia "Antes de viajar", rota do dia no Google Maps e "Mostrar ao motorista". Mesmo produto da primeira versão do Partiu, refeito do zero."

**Como ler**: "DEVE" (MUST) é obrigação. Cada requisito tem um código (FR-001), que os testes vão citar.

## Clarifications

### Session 2026-12-31

- Q: Medir quantas pessoas usam o Partiu Viajar? → A: Não medir.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Escolher a cidade e deslizar lugares (Priority: P1)

A pessoa escolhe país, estado e cidade e começa a ver lugares, um por vez, em cartões com foto. Desliza para a
direita no que quer conhecer e para a esquerda no que dispensa. O que ela quis vira um "match".

**Why this priority**: é a ideia central do produto. Montar viagem cansa porque começa em uma lista em branco;
aqui começa com uma pergunta simples: quero ou passo?

**Independent Test**: escolher uma cidade, votar em cinco lugares e conferir se os aceitos estão na lista de matches.

**Acceptance Scenarios**:

1. **Given** a tela inicial, **When** a pessoa escolhe país, estado e cidade, **Then** vê o primeiro cartão sem preencher mais nada.
2. **Given** um cartão, **When** ela desliza para a direita ou toca em "Quero", **Then** o lugar entra nos matches e o próximo cartão aparece.
3. **Given** um cartão, **When** ela desliza para a esquerda ou toca em "Passo", **Then** o lugar não entra nos matches.
4. **Given** um voto recém-dado, **When** ela desfaz, **Then** o mesmo lugar volta ao topo e o voto deixa de existir.
5. **Given** um cartão, **When** ela pede detalhes, **Then** vê descrição, tipo, crédito das fotos e preço, ou "não informado".
6. **Given** uma lista de matches, **When** ela desfaz um match, **Then** o lugar sai da lista.

---

### User Story 2 - Receber o roteiro por dia (Priority: P1)

Com os matches escolhidos, a pessoa pede o roteiro. O app junta lugares próximos no mesmo dia, põe em ordem,
estima horários e mostra tudo em lista e no mapa.

**Why this priority**: sem o roteiro, a pessoa só tem uma lista de favoritos. As histórias 1 e 2 juntas são o menor
produto que já serve para viajar.

**Independent Test**: com uma viagem já votada, gerar o roteiro e conferir se todo match está em um dia ou em "Ficaram de fora".

**Acceptance Scenarios**:

1. **Given** uma viagem de 3 dias com 9 matches, **When** a pessoa gera o roteiro, **Then** cada match aparece uma única vez, em um dia ou em "Ficaram de fora".
2. **Given** mais matches do que cabem nos dias, **When** o roteiro é gerado, **Then** o app avisa quantos não couberam e onde vê-los.
3. **Given** menos matches do que cabem, **When** o roteiro é gerado, **Then** o app completa os dias com lugares marcados como "Sugestão".
4. **Given** um roteiro pronto, **When** a pessoa abre um dia, **Then** vê as paradas em ordem, com horário e deslocamento estimados, e o mapa do dia.
5. **Given** as mesmas escolhas, **When** o roteiro é gerado duas vezes, **Then** o resultado é igual.

---

### User Story 3 - Ajustar e guardar a viagem (Priority: P2)

A pessoa muda datas, duração, companhia, interesses e orçamento; troca paradas de ordem ou de dia; tira e acrescenta
lugares; anota e marca itens de uma lista. Fecha o app e, na volta, tudo está lá.

**Why this priority**: o roteiro automático é um rascunho. Ele só vira plano quando a pessoa consegue corrigi-lo sem perder nada.

**Independent Test**: em um roteiro pronto, mover uma parada, reduzir a duração, fechar e reabrir, e conferir que nenhum lugar sumiu.

**Acceptance Scenarios**:

1. **Given** um roteiro, **When** a pessoa move uma parada para outro dia, **Then** os horários dos dois dias são refeitos.
2. **Given** uma viagem de 5 dias, **When** ela reduz para 3, **Then** os lugares são redistribuídos e os que não couberem vão para "Ficaram de fora".
3. **Given** um dia fora da melhor ordem, **When** ela toca em "Otimizar", **Then** o deslocamento total estimado não aumenta e nenhuma parada some.
4. **Given** uma viagem excluída por engano, **When** ela toca em "Desfazer" no aviso, **Then** a viagem volta inteira.
5. **Given** uma viagem salva, **When** ela reabre o app sem internet, **Then** consegue ler o roteiro.

---

### User Story 4 - Usar o app no próprio idioma (Priority: P2)

O app abre em inglês. Os botões EN, PT e ES trocam o idioma na hora, sem mexer na viagem.

**Why this priority**: o público inclui o turista estrangeiro, e trocar textos depois de tudo pronto custa mais.

**Independent Test**: criar uma viagem em inglês, trocar para português e espanhol e conferir que votos, ordem e anotações não mudaram.

**Acceptance Scenarios**:

1. **Given** a primeira abertura em um celular em português, **When** o app carrega, **Then** está em inglês, com os três botões visíveis.
2. **Given** o app em inglês, **When** a pessoa toca em PT, **Then** todos os textos, datas e números mudam, e a escolha vale na próxima abertura.
3. **Given** uma anotação da pessoa, **When** o idioma muda, **Then** a anotação continua como ela escreveu.

---

### User Story 5 - Viajar pelo Brasil com menos sustos (Priority: P3)

Em viagem com destino no Brasil, a pessoa lê o guia "Antes de viajar", abre a rota do dia no Google Maps e mostra ao
motorista o nome do lugar em português, em letras grandes.

**Why this priority**: resolve problemas reais do turista na rua, mas só faz sentido quando já existe roteiro.

**Independent Test**: criar uma viagem para uma cidade brasileira, com o app em inglês, e usar os três recursos.

**Acceptance Scenarios**:

1. **Given** uma viagem para o Brasil, **When** a pessoa abre o guia sem internet, **Then** lê todos os assuntos, com fonte e data da conferência.
2. **Given** uma viagem para outro país, **When** ela abre a viagem, **Then** o guia e o "Mostrar ao motorista" não aparecem.
3. **Given** um dia com 8 paradas, **When** ela abre a rota do dia, **Then** recebe partes numeradas, em que cada uma começa onde a anterior terminou.
4. **Given** uma parada, **When** ela toca em "Mostrar ao motorista", **Then** vê o nome em português, em letras grandes, e frases úteis com tradução.
5. **Given** um aparelho sem voz em português, **When** ela abre essa tela, **Then** o botão de ouvir não aparece e a tela explica por quê.

---

### User Story 6 - Instalar o app (Priority: P3)

Quem abre no navegador vê um aviso de que pode instalar o app. Instalado, ele abre pelo ícone, em tela cheia.

**Why this priority**: facilita voltar ao app na viagem, mas nada depende disso para funcionar.

**Independent Test**: abrir em um celular, seguir o aviso, instalar e abrir pelo ícone.

**Acceptance Scenarios**:

1. **Given** um navegador que permite instalar, **When** a pessoa abre o app, **Then** vê o aviso na tela inicial.
2. **Given** o aviso, **When** ela toca em "Agora não", **Then** ele some por 7 dias e o botão "Instalar app" continua disponível.
3. **Given** um iPhone, **When** ela toca em "Instalar", **Then** vê o passo a passo.
4. **Given** o app já instalado e aberto pelo ícone, **When** a tela inicial aparece, **Then** não há aviso nem botão de instalar.

### Edge Cases

- **Cidade sem lugares com foto**: o app diz isso e oferece escolher outra cidade.
- **Fonte de lugares fora do ar ou lenta**: aparece a mensagem de falha com "Tentar de novo", sem perder a viagem.
- **Nenhum match**: a pessoa pode gerar um roteiro só com sugestões ou mudar os interesses.
- **Baralho no fim**: o app avisa que a pessoa viu tudo e oferece montar o roteiro.
- **Registro salvo corrompido**: a viagem defeituosa é descartada com aviso; as outras continuam.
- **Navegador que bloqueia o armazenamento**: o app funciona e avisa que a viagem some ao fechar.
- **Lugar sem texto no idioma escolhido**: aparece o nome original e uma descrição curta pelo tipo.
- **Troca de idioma sem internet**: os lugares ficam no idioma anterior, com aviso, até a próxima abertura com rede.
- **Foto que não carrega**: o cartão continua utilizável, com nome e descrição.
- **Mudar interesses ou orçamento depois de votar**: os matches já dados continuam valendo, mesmo que não combinem mais com o filtro.
- **Gerar o roteiro de novo depois de ajustes manuais**: o app avisa que os ajustes serão refeitos e só continua com a confirmação da pessoa.
- **País sem estados na lista**: a escolha vai direto do país para a cidade.
- **Viagem que atravessa mês, ano ou horário de verão**: os dias continuam seguidos e corretos.

## Requirements *(mandatory)*

### Functional Requirements

**Destino e baralho**

- **FR-001**: O app DEVE deixar escolher país, estado e cidade, nessa ordem, com busca por nome em cada lista.
- **FR-002**: O app DEVE mostrar o primeiro cartão logo após a escolha da cidade; datas e preferências começam com valores iniciais ajustáveis.
- **FR-003**: O app DEVE mostrar um lugar por vez, só da cidade escolhida e região, que combine com ao menos um interesse, caiba no orçamento e ainda não tenha voto.
- **FR-004**: A pessoa DEVE poder votar por gesto, por botão e por teclado.
- **FR-005**: Desfazer DEVE restaurar exatamente a situação anterior ao último voto.
- **FR-006**: Cada lugar DEVE ter nome, ao menos uma foto e localização. Lugar extinto ou sem interesse turístico NÃO DEVE aparecer. Exceção: 10 lugares do catálogo próprio não têm foto livre e aparecem com um cartão ilustrado, marcado como "sem foto".
- **FR-007**: Enquanto houver outros tipos disponíveis, nenhum tipo de lugar DEVE ocupar mais de um quarto dos cartões já mostrados. O que exceder fica para o fim do baralho; nenhum lugar é descartado por isso.
- **FR-008**: Lugar sem preço conhecido DEVE passar em qualquer orçamento e aparecer como "Preço não informado".
- **FR-009**: Rio de Janeiro, São Paulo, Paris e Nova York DEVEM aparecer como atalhos na tela inicial e ter lugares com dicas próprias. Esses lugares, dicas e fotos, com seus créditos, são reaproveitados da primeira versão, por decisão do Ruiz.
- **FR-043**: O visual DEVE seguir o jeito dos aplicativos de encontros: foto em destaque, botões grandes de aceitar e recusar e abas embaixo. Marca, ícone, textos e imagens são próprios ou licenciados.
- **FR-044**: O primeiro match DEVE ser comemorado com uma tela própria, que oferece continuar deslizando ou ver os matches.

**Matches e roteiro**

- **FR-010**: A pessoa DEVE ver todos os matches em uma grade e poder desfazer qualquer um.
- **FR-011**: O roteiro DEVE conter cada match uma única vez ou listá-lo em "Ficaram de fora", com aviso da quantidade.
- **FR-012**: Lugar recusado NÃO DEVE entrar no roteiro gerado.
- **FR-013**: Sugestões só DEVEM completar os dias depois dos matches e DEVEM ser marcadas como sugestão.
- **FR-014**: O roteiro gerado DEVE agrupar lugares próximos, com no máximo 5 paradas por dia, ou 4 em viagem com família. Nos ajustes, a pessoa PODE passar desse limite, com aviso de dia cheio.
- **FR-015**: Nenhum dia DEVE ficar com uma única parada enquanto outro dia tiver três ou mais.
- **FR-016**: Dia sem parada de comida DEVE ter pausa de almoço. Horários DEVEM andar de 5 em 5 minutos.
- **FR-017**: A mesma entrada DEVE gerar o mesmo roteiro.
- **FR-018**: Horários e deslocamentos DEVEM ser rotulados como estimativa.
- **FR-019**: Cada dia DEVE ter mapa com as paradas numeradas. Sem rede, DEVE haver uma representação simplificada das posições.
- **FR-045**: A visão geral DEVE mostrar todos os dias em um só mapa, diferenciados por cor e número, e um resumo com total de paradas, distância estimada e paradas por interesse.

**Ajuste e guarda**

- **FR-020**: A viagem DEVE ter de 1 a 14 dias e ajuste de data inicial, companhia, interesses e orçamento.
- **FR-021**: A pessoa DEVE poder reordenar, mover de dia, remover e adicionar paradas, sem depender de gesto.
- **FR-022**: Otimizar um dia NÃO DEVE aumentar o deslocamento total estimado, medido em distância, nem perder paradas.
- **FR-023**: Reduzir a duração DEVE redistribuir os lugares sem apagar nenhum.
- **FR-024**: A viagem DEVE ter visão geral com horas de luz do dia, nota livre e lista de tarefas. Clima típico e feriados só aparecem para destinos com dado conferido.
- **FR-025**: A pessoa DEVE poder copiar o roteiro como texto para compartilhar.
- **FR-026**: O app DEVE guardar várias viagens no aparelho e permitir excluir, com opção de desfazer.
- **FR-027**: Os lugares encontrados DEVEM ficar guardados na viagem, para que o roteiro não mude se a fonte mudar.

**Idioma**

- **FR-028**: O app DEVE abrir em inglês na primeira vez, qualquer que seja o idioma do aparelho, e lembrar a escolha da pessoa.
- **FR-029**: Todo texto de tela DEVE existir em inglês, português do Brasil e espanhol.
- **FR-030**: Trocar o idioma NÃO DEVE alterar votos, roteiro, ordem nem textos escritos pela pessoa.
- **FR-031**: Datas, horas e números DEVEM seguir o idioma. Distância fica em km e temperatura em °C.

**Brasil**

- **FR-032**: Viagem com destino no Brasil DEVE oferecer o guia "Antes de viajar" com telefones de emergência, visto, dinheiro, internet, tomada e voltagem, transporte, segurança e saúde.
- **FR-033**: Cada assunto do guia DEVE ter fonte e data da conferência e abrir sem internet. A dica de tomada e voltagem não cita norma técnica e só é publicada depois da revisão do Ruiz.
- **FR-034**: Todo dia de viagem, em qualquer país, DEVE oferecer a rota no Google Maps com todas as paradas na ordem do roteiro, dividida em partes que se emendam quando passar do limite aceito pelo Google Maps.
- **FR-035**: Em viagem no Brasil, "Mostrar ao motorista" DEVE exibir o nome do lugar em português, qualquer que seja o idioma do app, com frases úteis e áudio quando o aparelho tiver voz em português.

**Instalação e uso sem internet**

- **FR-036**: O app DEVE avisar, na tela inicial, que pode ser instalado, quando o aparelho permitir. "Agora não" DEVE esconder o aviso por 7 dias.
- **FR-037**: Onde o navegador não oferecer a instalação direta no celular, o app DEVE mostrar o passo a passo.
- **FR-038**: Depois da primeira visita, o app DEVE abrir sem internet, com as viagens salvas.
- **FR-046**: Quem usa o app no Safari sem instalar DEVE ser avisado de que o navegador pode apagar as viagens depois de 7 dias sem uso, e de que instalar evita isso. O aviso DEVE dizer também que o app instalado não mostra as viagens criadas antes no Safari.

**Privacidade, acesso e créditos**

- **FR-039**: Viagens, votos e anotações NÃO DEVEM sair do aparelho. Só saem os dados da tabela abaixo. O app NÃO DEVE medir uso nem registrar visitas.
- **FR-040**: Toda foto DEVE ter autor, licença e link da fonte ou, se a fonte não informar, link para a página onde eles estão.
- **FR-041**: Todas as telas DEVEM funcionar em 360 px de largura e atender ao nível AA das WCAG 2.2, com teclado e leitor de tela, nos temas claro e escuro do aparelho.
- **FR-042**: Dado lido do aparelho ou vindo de fora DEVE ser validado antes do uso e exibido como texto.

| Dado que sai do aparelho | Para onde | Por quê |
|---|---|---|
| Localização e código público da cidade escolhida, e idioma | Fonte pública de lugares | Buscar os lugares |
| Nomes públicos dos lugares | Fonte pública de textos e fotos | Buscar descrição, foto e crédito |
| Área do mapa vista na tela | Serviço de mapas | Desenhar o mapa |
| Coordenadas das paradas do dia | Google Maps, só quando a pessoa toca no link | Abrir a rota |
| Texto da frase ou nome do lugar | Serviço de voz do navegador, em alguns aparelhos, só quando a pessoa toca em ouvir | Falar em português |

### Key Entities

- **Destino**: país, estado, cidade e localização.
- **Lugar**: nome, tipo, interesses, fotos com crédito, localização, descrição, duração sugerida da visita e preço, quando conhecido.
- **Voto**: "quero" ou "passo" da pessoa para um lugar, na ordem em que foi dado.
- **Viagem**: destino, data inicial, duração, companhia, interesses, orçamento, lugares encontrados, votos, roteiro, nota e lista de tarefas.
- **Roteiro**: dias da viagem, cada um com paradas em ordem, mais a lista "Ficaram de fora".
- **Parada**: um lugar em um dia, com horário estimado e origem (match ou sugestão).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A pessoa chega ao primeiro cartão com três escolhas: país, estado e cidade.
- **SC-002**: Uma pessoa que nunca usou o app vai da tela inicial ao roteiro pronto em menos de 2 minutos, com 5 votos.
- **SC-003**: Em 100% dos roteiros testados, todo match está em um dia ou em "Ficaram de fora".
- **SC-004**: O roteiro de 14 dias aparece em até 1 segundo em um celular intermediário.
- **SC-005**: O primeiro cartão de uma cidade nova aparece em até 10 segundos em rede 4G, em 9 de cada 10 tentativas com a fonte no ar.
- **SC-006**: Todo o caminho principal pode ser feito só com teclado e sem nenhuma falha de nível AA na verificação automática de acessibilidade.
- **SC-007**: Nenhum texto de tela fica sem tradução nos três idiomas.
- **SC-008**: Uma viagem salva abre sem internet em 100% das tentativas depois da primeira visita completa.

## Assumptions

- **Público**: viajante com celular, que fala inglês, português ou espanhol e planeja de 1 a 14 dias em uma cidade.
- **Valores iniciais** (iguais aos da primeira versão): 3 dias, começando dali a 30 dias, com amigos, todos os interesses e sem limite de orçamento.
- **Interesses**: cultura, natureza, comida, entretenimento, bem-estar e compras. **Companhia**: sozinho, família, romântico, amigos e negócios. **Orçamento**: econômico, padrão e sem limite.
- **Fora do escopo**: login, sincronização entre aparelhos, viagem em grupo, reservas, conversor de moeda, horário de funcionamento, notas em estrelas e viagem com várias cidades.
- **Lugares** vêm de fonte pública e gratuita. Restaurantes serão poucos, e cidades pequenas podem ter poucos cartões.
- **Deslocamento** é estimado pela distância, sem trânsito.
- **Clima e feriados**: clima típico só nas quatro cidades da tela inicial; feriados só de Brasil, França e Estados Unidos, como na primeira versão.
- **Convivência com a primeira versão**: o app novo terá endereço próprio, e a primeira versão continua no ar para a comparação. Viagens salvas em uma não aparecem na outra.
- **Cidades com catálogo próprio**: o baralho mostra primeiro os lugares do catálogo e completa com os da fonte pública, sem repetir.
- **Nome**: "Partiu Viajar" é o nome usado aqui. O nome final pode mudar sem afetar os requisitos.
- **Revisão de idioma**: inglês e espanhol são escritos pelo agente, sem revisão de falante nativo.

### Diferenças em relação à primeira versão

- **Entra**: uso completo por teclado e leitor de tela (WCAG 2.2 AA), largura mínima de 360 px e limites de tempo (SC-004 e SC-005).
- **Muda**: o limite por tipo de lugar passa a ser proporcional (FR-007), e a viagem corrompida é descartada com aviso, não em silêncio.
- **Reaproveita**: os 83 lugares, dicas e fotos das quatro cidades com catálogo próprio (FR-009). O código é novo.
- **Sai**: nada de propósito.
