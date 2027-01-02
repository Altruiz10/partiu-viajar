# Diário do caso: Partiu refeito com o Spec Kit

Registro do que aconteceu, na ordem, para uso na revista Oficina de IA. Entram também os erros.
Horários em UTC.

## Condições da comparação (ler antes de comparar)
- O primeiro Partiu foi feito **sem** o Spec Kit, mas não sem método: já tinha PRD, regras numeradas, decisões e testes.
- Quem constrói esta versão é o mesmo tipo de agente (Claude), e ele leu a especificação, a arquitetura e uma tela da primeira
  versão antes de começar. Ele parte, portanto, de um problema já entendido. Tempo e número de erros não são comparáveis de forma justa.
- O código-fonte da primeira versão não é copiado. Se algo dela for reaproveitado, este diário diz o quê.

## Etapa 0: instalar (2026-12-31, 16:14)
```bash
uv tool install specify-cli --from "git+https://github.com/github/spec-kit.git@v1.5.1"
specify init partiu-viajar --integration claude --script sh
```
- Versão fixada: 1.5.1. O comando criou `.specify/` (modelos, scripts e constituição em branco) e nove skills em `.claude/skills/`.
- **Tropeço 1:** o agente não tem permissão para criar repositórios na conta do Ruiz (erro 403 do GitHub). O trabalho começou
  em um Git local, e o repositório ficou para o Ruiz criar.
- `specify init` não iniciou o Git. Foi preciso rodar `git init`.

## Pausa (2026-12-31, 16:15)
- O Ruiz decidiu levar esta construção para um projeto separado. O trabalho parou aqui de propósito.
- Feito: instalação do Spec Kit. **Nenhuma etapa do fluxo foi executada ainda**: a constituição continua em branco.
- Próximo passo: `/speckit-constitution`, depois `/speckit-specify`.

## Como retomar
```bash
git clone partiu-viajar.bundle partiu-viajar
cd partiu-viajar
git remote set-url origin https://github.com/Altruiz10/partiu-viajar.git   # depois que o repositório existir
git push -u origin main
```

## Retomada: repositório no GitHub (2026-12-31, 16:29)
- O Ruiz criou o repositório, que é público, e o histórico foi enviado para lá.
- **Tropeço 2:** o repositório estava vazio, e o GitHub adotou como padrão o primeiro ramo recebido, um ramo de trabalho, não o
  `main`. O `main` foi criado depois, no mesmo ponto. A troca do ramo padrão ficou para o Ruiz, porque o agente não tem essa permissão.

## Leitura da primeira versão (16:30)
- Lido do repositório da primeira versão: README, AGENTS, PRD, regras, arquitetura, especificação de testes, os textos em português,
  o guia do Brasil, a lista das 4 cidades com catálogo próprio e a descrição dos 4 pull requests. O código das regras, das telas e
  dos testes não foi lido.
- **Tropeço 3:** o Ruiz pediu também a leitura da conversa do projeto "App de Viagem". O agente que escreve os documentos não tem acesso a
  outro projeto. O agente coordenador leu a conversa, menos um trecho final, e mandou um resumo com as falas do Ruiz. O resumo chegou depois
  da primeira redação da constituição e mudou um ponto: a dica de tomada e voltagem não precisa citar norma elétrica.
- As 21 imagens de referência daquele projeto ainda não foram abertas.

## Etapa 1: constituição (16:31)
```text
/speckit-constitution
```
- O agente seguiu o roteiro do arquivo `.claude/skills/speckit-constitution/SKILL.md` passo a passo, em vez de digitar o comando, porque
  a sessão foi aberta fora da pasta do projeto e o comando não estava na lista dela.
- Comando que o roteiro manda rodar:
```bash
.specify/scripts/bash/resolve-template.sh constitution-template --json
```
- Entrada: o pedido do Ruiz e os documentos da primeira versão. O Ruiz não ditou os princípios; o agente os propôs.
- Gerado: `.specify/memory/constitution.md`, versão 1.0.0, com 7 princípios. Os títulos `Core Principles` e `Governance` ficaram em inglês
  porque o Spec Kit manda manter os títulos do modelo.
- O relatório que o Spec Kit pede para apagar antes do commit foi guardado em `docs/caso/etapa-1-relatorio.md`.
- Reaproveitado da primeira versão, como ideia e com outra redação: não perder lugar curtido, não inventar dado, crédito das fotos, dados só no
  aparelho, três idiomas, uso sem internet e mesmo roteiro para a mesma entrada.
- Novo em relação à primeira versão: aprovação a cada etapa, acessibilidade WCAG 2.2 AA, largura mínima de 360 px e o princípio do registro do caso.
- **Situação:** aguarda a revisão do Ruiz. A data de ratificação fica pendente até lá.

## Spec Kit em modo global (16:31)
```bash
uv tool install specify-cli --from "git+https://github.com/github/spec-kit.git@v1.5.1"
specify version   # 1.5.1, chamado de fora da pasta do projeto
```
- A pedido do Ruiz, o `specify` foi instalado como ferramenta da máquina em que o agente trabalha agora. A instalação da etapa 0 tinha sido em outra.
- Essa máquina é temporária. Em uma máquina nova, o comando precisa ser repetido. Os comandos `/speckit-...` não dependem disso: estão no repositório.
- **Tropeço 4:** a captura de tela da constituição no GitHub saiu sem formatação, porque a rede do agente bloqueia o endereço dos estilos do
  site. A imagem foi descartada, e esta etapa ficou sem tela.

## Aprovação da etapa 1 (2026-12-31, 18:00)
- O Ruiz aprovou a constituição sem pedir mudanças. A data de ratificação foi preenchida e o pull request 1 foi juntado ao `main`.

## Etapa 2: especificação (18:01)
```text
/speckit-specify Partiu Viajar: app web instalável para planejar viagens deslizando lugares, como em um app de encontros. [...]
```
- O texto completo da entrada está no campo `Input` da especificação. Quem o escreveu foi o agente, a partir dos pedidos do Ruiz.
- Desta vez o comando rodou de verdade, porque a pasta do projeto já fazia parte da sessão.
- Gerado: `specs/001-planejar-viagem/spec.md`, com 6 histórias, 45 requisitos e 8 critérios de sucesso, e
  `specs/001-planejar-viagem/checklists/requirements.md`, a lista de qualidade que o próprio comando pede.
- **Tropeço 5:** a primeira redação foi escrita só com os documentos da primeira versão. Quando as 21 imagens de referência e as 4 telas da
  primeira versão chegaram, apareceram itens que faltavam: o visual de app de encontros, a tela do primeiro match, o mapa com todos os dias, o
  resumo da viagem e o tema escuro. Viraram os requisitos FR-043 a FR-045 e um acréscimo no FR-041.
- **Correção do registro da etapa 1:** nesta etapa o agente leu também trechos do código da primeira versão (cálculo de datas e feriados,
  valores iniciais, limites de paradas e o começo do catálogo), para descobrir números que os documentos não traziam. Nada foi copiado, mas a
  comparação deve levar isso em conta.
- As 21 imagens são capturas de um vídeo sobre o app de outra empresa. Serviram só de referência de fluxo e não entram neste repositório.
- A lista de qualidade tem 15 de 16 itens marcados. O que falta é uma dúvida que só o Ruiz decide: o que fazer com os lugares e dicas próprios de
  Rio, São Paulo, Paris e Nova York.
- **Situação:** aguarda a revisão do Ruiz.

## Aprovação da etapa 2 (2026-12-31, 23:23)
- O Ruiz aprovou a especificação e decidiu a dúvida em aberto: os 83 lugares, dicas e fotos de Rio, São Paulo, Paris e Nova York vêm da
  primeira versão. É conteúdo reaproveitado, não código. A lista de qualidade ficou com 16 de 16 itens.

## Etapa 3: esclarecimentos (23:24)
```text
/speckit-clarify
```
- O comando varre a especificação atrás de pontos vagos e faz no máximo 5 perguntas, uma por vez.
- O agente fez uma pergunta ao Ruiz: medir ou não o uso do app.
- Quatro pontos foram resolvidos sem pergunta e escritos na especificação: matches antigos valem depois de mudar o filtro; refazer o roteiro pede
  confirmação; o app novo tem endereço próprio e convive com o antigo; o catálogo próprio vem antes da fonte pública.
- Resposta do Ruiz (23:25): não medir o uso. Entrou no FR-039. A lista de qualidade segue com 16 de 16 itens.

## Etapa 4: plano técnico (23:26)
```text
/speckit-plan
```
```bash
.specify/scripts/bash/setup-plan.sh --json     # cria o plan.md a partir do modelo
```
- Gerados em `specs/001-planejar-viagem/`: `plan.md`, `research.md`, `data-model.md`, `quickstart.md` e `contracts/` (dois contratos).
- As fontes de dados foram testadas de verdade antes de entrar no plano: 4 cidades na Wikidata, entre 0,6 e 2,5 segundos.
- **A pesquisa corrigiu a especificação já aprovada, em dois pontos:**
  - o Safari apaga os dados de um site depois de 7 dias sem uso, a não ser que o app esteja instalado. Virou o FR-046;
  - 10 dos 83 lugares do catálogo não têm foto, e o FR-006 exigia foto de todos. Entrou uma exceção.
- **Tropeço 6:** a versão mais nova do TypeScript (7.1) não serve, porque o verificador de código ainda não a aceita. Fica a 6.0.
- **Tropeço 7:** a página oficial com os limites de uso da Wikidata não abriu. O plano registra isso como pendência.
- Mais leitura da primeira versão nesta etapa: os dois scripts que geram dados (cidades e tipos de lugar) e a estrutura do catálogo. O plano escolhe as mesmas
  ferramentas da primeira versão, para a comparação ficar só no método.
- **Situação:** aguarda a revisão do Ruiz.

## Mudança de destino do caso (23:27)
- O Ruiz avisou que ainda não sabe como o caso entra na revista e que a intenção é entregá-lo como bônus do livro sobre agentes e engenharia de software.
  O registro continua igual. A constituição ainda cita a revista; o texto será ajustado quando o formato estiver decidido.

## Aprovação da etapa 4 (2026-12-31, 23:31)
- O Ruiz aprovou o plano técnico e os dois ajustes na especificação, sem pedir mudanças.
- O repositório continua público, por decisão do Ruiz, para servir de divulgação.

## Etapa 5: tarefas e análise (23:32)
```text
/speckit-tasks
/speckit-analyze
```
- Gerado: `specs/001-planejar-viagem/tasks.md`, com 81 tarefas: 26 comuns (projeto, base e fechamento) e 55 nas 6 histórias. Os 46 requisitos têm ao menos uma.
- O `/speckit-analyze` leu a primeira versão da lista, com 80 tarefas, e achou 5 problemas. O relatório está em `docs/caso/etapa-5-analise.md`.
- **Tropeço 8:** a especificação aprovada se contradizia. Um requisito limitava o dia a 5 paradas, e um cenário falava em 8. O limite passou a valer só para o
  roteiro gerado; nos ajustes à mão, a pessoa pode passar, com aviso.
- **Tropeço 9:** a ordem do plano aprovado não fechava. O uso sem internet só era construído na história 6, mas as histórias 3 e 5 já dependiam dele. Ele foi
  para a história 3.
- **Situação:** aguarda a revisão do Ruiz. Depois começa o código.

## Aprovação da etapa 5 (2027-01-01, 18:01)
- O Ruiz aprovou a lista de tarefas e as duas correções. Começa o código.

## História 1: escolher a cidade e deslizar (2027-01-01)
```text
/speckit-implement Fases 1, 2 e 3. Parar no checkpoint da história 1
npm run destinos          # lista de países, estados e cidades
node scripts/gerar-tipos.mjs
npm run check
npm run test:e2e
```
- Feito: tarefas T001 a T029. Os testes entraram em envios próprios, antes do código. Na primeira execução, falharam porque o código ainda não existia.
- **Reaproveitado da primeira versão**, por decisão do Ruiz: nomes, descrições, dicas, preços, durações, localizações e categorias dos 83 lugares, e 143 fotos com
  créditos. O tipo de cada lugar e a ligação com a Wikidata são novos. Os campos "combina com" e "melhor momento" não vieram: não estão no modelo de dados.
- **Tempo até o primeiro cartão**, com a Wikidata real e rede 4G simulada por cálculo (1,6 Mb/s), uma tentativa por cidade: Ouro Preto 1,3 s; Lisboa 1,9 s;
  Londres 5,3 s; Tóquio 5,4 s. O limite é 10 s. Falta medir em celular de verdade, e com 10 tentativas, para provar o "9 em cada 10" do SC-005.
- **Tropeço 10:** a lista de cidades chamava os Estados Unidos de "United States" em português, e Nova York de "Nova Iorque". Os países passaram a vir do próprio Node.
- **Tropeço 11:** a Wikipédia e o Commons recusaram as chamadas deste servidor (erro 429). No navegador é pior: a recusa chega sem permissão de leitura, e o app não
  consegue ver quanto esperar. O plano mudou: os nomes vêm junto da consulta da Wikidata, e o primeiro cartão não depende mais dessas duas fontes.
- **Tropeço 12:** pedir lugares e textos em uma consulta só levou 11,5 s em Londres. Em duas consultas, cerca de 4 s.
- **Tropeço 13:** um teste esperava o nome da igreja escrito em Portugal, e a fonte tinha também o nome usado no Brasil. O teste foi corrigido, porque o nome do Brasil
  serve melhor ao motorista.
- **Tropeço 14:** o teste de "país sem estados" usava Mônaco, que tem um. Passou a usar Singapura.
- **Tropeço 15:** o aviso "este navegador não está guardando dados" cobria os botões de voto. Um teste no navegador pegou; o aviso foi para o topo.
- **Tropeço 16:** o verificador de acessibilidade achou uma galeria de fotos que o teclado não alcançava. Corrigida.
- **Requisito esclarecido:** em Ouro Preto, 36 dos 80 lugares são igrejas. O FR-007 podia ser lido como "jogue fora o excesso". Ficou: as igrejas se intercalam com
  os outros tipos e o excesso vai para o fim.
- **Não conferido:** fotos de cidades fora do catálogo abertas direto do Commons em um navegador, por causa do tropeço 11; gesto com o dedo em aparelho real; leitor de tela.
- Telas em `docs/caso/historia-1/`.
- **Situação:** aguarda a revisão do Ruiz.

## Aprovação da história 1 (2027-01-01, 19:56)
- O Ruiz aprovou. Começa a história 2.

## História 2: roteiro por dia (2027-01-01)
```text
npm install leaflet && npm install -D @types/leaflet fast-check
npm run check
npm run test:e2e
```
- Feito: tarefas T030 a T040. Os testes entraram em envio próprio, falhando, antes do código.
- **Como o roteiro é montado**, sem IA e sem sorteio: entram os matches, na ordem dos votos, até 5 por dia (4 com família); os próximos ficam no mesmo dia;
  sugestões completam os dias mais vazios; cada dia recebe a ordem de menor caminho.
- **Estimativas escolhidas pelo app**, sem fonte externa: a rua é 30% mais longa que a linha reta; até 1,8 km vai a pé, a 4,5 km/h; acima disso, de carro, a 22 km/h mais
  7 minutos de espera. Uma sugestão não entra se o dia passar de 8 horas de visita. As telas dizem que são estimativas.
- **Tempo do roteiro de 14 dias** (limite: 1 s), com 20 matches no Rio, do toque até a tela, processador 4 vezes mais lento: 138 ms na primeira vez e 73 ms ou menos
  nas quatro seguintes. Medido no computador de construção, não em celular.
- **Tropeço 17:** ao voltar do dia para a visão geral, a tela ficava em branco. Em navegador novo, o comando que rola a página devolve um valor, e o React o
  tomava por uma função de limpeza. A verificação de tipos não viu; o teste do botão voltar pegou.
- **Tropeço 18:** um teste importava a ferramenta de sorteio do jeito errado, e por isso nem chegava a rodar. Só a importação mudou; o que ele exige continua igual.
- **Não conferido:** horário de funcionamento dos lugares (o app não tem esse dado e avisa na tela); tempos reais de trânsito; mapa e toque em celular de verdade;
  leitor de tela.
- Telas em `docs/caso/historia-2/`.
- **Situação:** aguarda a revisão do Ruiz.

## Aprovação da história 2 (2027-01-02, 02:43)
- O Ruiz aprovou a história 2. Em seguida, no chat do projeto, aprovou também as próximas: "Aprova as seguintes também". As histórias 3 a 6 seguem sem
  parar entre uma e outra, cada uma com telas e pedido de junção próprios. A publicação do app continua dependendo da revisão do Ruiz.

## História 3: ajustar e guardar a viagem (2027-01-02)
```text
npm install -D vite-plugin-pwa
npm run check
npm run test:e2e
```
- Feito: tarefas T041 a T052. Os testes entraram em envio próprio, falhando, antes do código.
- **Feriados:** a regra de cada país foi conferida com o calendário de 2027: portaria federal (Brasil), service-public.fr (França) e um tribunal federal (Estados
  Unidos, porque a página do órgão oficial só ia até 2020). Nos Estados Unidos o app mostra a data do feriado, e não a da folga.
- **Clima:** médias do INMET, da Météo-France e da NOAA, lidas nas tabelas da Wikipédia, porque os sites do INMET e da OMM não abrem neste servidor. Só São Paulo, em
  janeiro, foi conferida direto em uma página do INMET, e bateu. As médias do Rio são de 1981 a 2010; as outras, de 1991 a 2020.
- **Luz do dia:** calculada pela latitude e pela data, sem fonte externa. Paris deu cerca de 16 h 10 em junho, como esperado.
- **Tropeço 19:** o teste com viagens sorteadas achou um lugar que sumia: recusado no baralho, posto à mão no roteiro e perdido ao encurtar a viagem. Corrigido.
- **Tropeço 20:** "Otimizar" pode encurtar o caminho e aumentar o tempo, quando troca um trecho de carro por dois a pé. O FR-022 não dizia qual medida vale. Ficou: a
  distância, que é o total mostrado na tela. O teste, que exigia as duas, mudou junto.
- **Tropeço 21:** a primeira conta da luz do dia errava perto dos equinócios. Trocada por um modelo que considera a órbita da Terra.
- **Tropeço 22:** o aviso com "Desfazer" cobria o botão "Done", sem jeito de rolar a tela. Um teste no navegador ficou preso e mostrou isso.
- **Tropeço 23:** dois testes de uso sem internet falharam por erro deles: recarregar a mesma aba volta à tela em que a pessoa estava. Passaram a abrir uma aba nova.
- **Tropeço 24:** as telas mostraram um roteiro sem fotos quando a internet caía logo após a primeira visita. O app passou a guardar as fotos do roteiro.
- **Modelo de dados:** o roteiro ganhou dois campos, `sobras` e `ajustado`, para o FR-023 e para a confirmação antes de refazer.
- **Aviso de segurança aceito:** a ferramenta do uso sem internet depende de um pacote com falha moderada (`glob`). Ele só roda na montagem do site, com nomes de arquivos
  nossos, e não vai para o celular da pessoa. A versão que o corrige ainda não existe.
- **Não conferido:** celular de verdade e leitor de tela. Sem internet, fotos de cidades fora do catálogo aparecem como cartão ilustrado, e o mapa vira desenho.
- Telas em `docs/caso/historia-3/`.

## História 4: três idiomas (2027-01-02)
```text
npm run check
npm run test:e2e
```
- Feito: tarefas T053 a T058. Os testes entraram em envio próprio, falhando, antes do código.
- A troca muda textos, datas, horas e números na hora. Os lugares das viagens salvas são buscados de novo no outro idioma, e só os textos deles mudam: votos, ordem,
  roteiro e anotações ficam iguais. Sem rede, o app avisa, mantém o idioma anterior nos lugares e tenta de novo quando a rede volta.
- **Tropeço 25:** três testes novos estavam errados, e não o app. Um confundia a Wikipédia com uma consulta à Wikidata que cita o endereço dela; outro esperava "09:00", e
  o formato do português é "9:00"; no terceiro, a barra de abas cobria metade de um botão e o verificador o via pequeno demais.
- **Decisão:** ao trocar de idioma, país e estado já tocados na tela inicial são esquecidos. As listas mudam de ordem em cada idioma, e guardar a posição levaria à
  cidade errada.
- **Não conferido:** revisão dos textos em espanhol por uma pessoa que fale o idioma; leitor de tela com as três vozes.
- Telas em `docs/caso/historia-4/`.

## História 5: recursos do Brasil (2027-01-02)
```text
npm run check
npm run test:e2e
```
- Feito: tarefas T059 a T063 e T065 a T067. Os testes entraram em envio próprio, falhando, antes do código.
- Cada frase do guia foi comparada com a fonte que aparece embaixo dela. Algumas páginas foram lidas em cópia guardada pela ferramenta de leitura, a mais antiga de outubro
  de 2026, e três não informam a data da cópia.
- **Achado 1:** as fontes discordam sobre a febre amarela. O Smartraveller, da Austrália, diz que o certificado pode ser exigido na entrada; o Ministério da Saúde diz que o
  Brasil não exige. O guia segue o Ministério, que é quem define a regra.
- **Achado 2:** frases comuns em guias de viagem ficaram de fora por falta de fonte, como "prefira caixas eletrônicos dentro de bancos".
- **Achado 3:** as páginas de visto do Itamaraty barram leitura automática. A regra do visto eletrônico foi conferida no site oficial do pedido.
- **Tropeço 26:** o teste da rota repetiu o tropeço 18, a importação errada da biblioteca de testes por propriedades. Registrar um erro não basta para não repeti-lo.
- **Tropeço 27:** a foto dos detalhes encolhia para uma faixa fina quando o painel tinha muito conteúdo. Nenhum teste via; a tela registrada mostrou. Corrigido, com teste.
- **Pendente (T064):** a dica de tomada e voltagem foi enviada ao Ruiz e não está no app nem neste repositório. Um teste registra que só ela falta.
- **Não conferido:** links do Google Maps em celular de verdade, voz em aparelho de verdade e revisão do espanhol por falante do idioma.
- Telas em `docs/caso/historia-5/`.

## Aprovação da dica elétrica (2027-01-02)
- Pergunta ao Ruiz: "Aprovar a dica de tomada e voltagem para o guia do Brasil?". Resposta: **"Aprovar sem citar cidades"**, a opção recomendada, porque não achei lista oficial
  da ANEEL para confirmar a voltagem de cada cidade.
- A dica entrou no guia nos três idiomas (T064). Sem a lista de cidades, "pode ter as duas" ficou sem sentido e virou "pode ter duas voltagens"; o resto é o texto enviado.

## História 6: instalar o app (2027-01-02)
```text
npm run check
npm run test:e2e
```
- Feito: tarefas T068 a T073. Os testes entraram em envio próprio, falhando, antes do código.
- O aviso muda conforme o aparelho: janela do próprio navegador quando ele oferece, passo a passo no iPhone, no Android e no Safari do Mac, e nada onde não dá para instalar.
- **Achado:** o [WebKit](https://webkit.org/tracking-prevention/) confirma as duas metades do FR-046: o Safari apaga os dados do site após 7 dias sem uso, e o app instalado fica de fora
  dessa regra, com os dados separados.
- **Tropeço 28:** a primeira versão do aviso não dizia que o app instalado começa vazio; isso só aparecia no passo a passo. Os testes passavam, porque eu os escrevi com a mesma falha.
  A releitura do FR-046 ao lado da tela mostrou. Corrigidos a tela e o teste.
- **Não conferido:** a instalação em Android, iPhone e Mac de verdade. As páginas de ajuda da Apple e do Google não abriram o passo a passo do celular para leitura automática; os passos
  do celular vêm de um guia de terceiros, e os do Mac, da Apple.
- Telas em `docs/caso/historia-6/`.

## Fase final: o que vale para o app inteiro (2027-01-02)
```text
npm run check
npm run test:e2e
```
- Feito: tarefas T074 a T080. Revisão em `docs/caso/revisao.md`, validação em `docs/caso/validacao.md`, tela de créditos em `docs/caso/fase-final/`.
- **Tropeço 29:** o primeiro teste com a política de segurança ligada mostrou um arquivo de fonte embutido no código, que a política barrava. Correção: não embutir arquivos, em vez de
  afrouxar a regra.
- **Tropeço 30:** o caminho inteiro só com teclado achou dois defeitos que os testes de cada história não viam: o foco da busca e painéis que não rolavam.
- **Tropeço 31:** a busca real em dez cidades mostrou a própria Cusco como primeiro cartão. Os testes usam só a resposta gravada de Ouro Preto e não tinham como ver isso.
- **Tropeço 32:** dois dos testes novos estavam errados: um não abria a lista de fotos antes de procurá-la, e outro esperava um só resultado onde há dois.
- **Achado:** os termos do plano gratuito da Vercel limitam a uso pessoal ou não comercial, e o app será bônus de um livro pago. A escolha da hospedagem ficou com o Ruiz.
- **Falta:** T081, publicar, só com o aval do Ruiz.

## Publicação (2027-01-02)
- Pergunta ao Ruiz: "Escolher onde publicar o Partiu Viajar". Resposta: **"Cloudflare Pages, grátis"**, a opção recomendada.
- O plano previa a Vercel, e a leitura dos termos mudou a escolha. As regras de segurança passaram de `vercel.json` para `public/_headers`, sem mudar o conteúdo.
- A documentação da Cloudflare hoje recomenda o Workers para projetos novos e mantém o Pages. Ficou o Pages, que foi o aprovado e publica um site estático sem arquivo extra.
