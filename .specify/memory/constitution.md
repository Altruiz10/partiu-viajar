# Constituição do Partiu Viajar

O Partiu Viajar é um app web para planejar viagens: a pessoa escolhe uma cidade, desliza lugares
("quero" ou "passo") e recebe um roteiro por dia. Este documento diz o que vale em qualquer etapa da
construção. O que o app faz fica na especificação; como ele é feito, no plano técnico.

**DEVE** (MUST) marca regra obrigatória. **CONVÉM** (SHOULD) marca recomendação: descumprir exige
motivo escrito no plano.

## Core Principles

### I. Primeiro o documento, depois o código

- Toda funcionalidade DEVE passar por especificação, plano e tarefas antes de ter código.
- Cada etapa DEVE ser aprovada pelo Ruiz antes de a próxima começar.
- Se o código e a especificação discordarem, o trabalho DEVE parar até um dos dois ser corrigido.

**Por quê**: corrigir um parágrafo custa menos do que corrigir um app pronto.

### II. Toda regra tem um teste que falhou antes

- Cada regra de negócio DEVE ter um identificador na especificação e ao menos um teste que o cite.
- O teste DEVE ser escrito antes do código e ser visto falhando.
- Um teste NÃO DEVE ser alterado, pulado ou apagado só para passar. Se ele parece errado, a
  especificação é revista primeiro.
- O caminho principal, da escolha da cidade ao roteiro, DEVE ter teste em navegador, em tela de celular.

**Por quê**: um teste que nunca falhou não prova que verifica alguma coisa.

### III. Nada some e nada é inventado

- O app NÃO DEVE descartar uma escolha da pessoa sem avisar. Lugar curtido que não couber no roteiro
  DEVE aparecer como "ficou de fora".
- Preço, horário, nota ou feriado desconhecido DEVE aparecer como não informado, ou não aparecer.
- Estimativa DEVE ser rotulada como estimativa.
- Toda foto DEVE ter autor, licença e link da fonte. Se a fonte não informar autor ou licença, o app
  DEVE levar à página onde eles estão.
- Orientação ao viajante (visto, saúde, segurança) DEVE ter fonte e data de conferência.

**Por quê**: a pessoa toma decisões reais, com dinheiro e tempo, a partir do que lê no app.

### IV. Os dados da viagem são da pessoa

- Viagens, votos e anotações DEVEM ficar no aparelho da pessoa.
- Todo dado que sair do aparelho DEVE estar listado na especificação: qual, para onde e por quê.
- Dado vindo de fora ou do armazenamento DEVE ser validado antes do uso e exibido como texto, nunca
  executado como código.
- O repositório é público: senha, chave e dado pessoal NÃO DEVEM entrar nele.

**Por quê**: um roteiro revela onde a pessoa estará e quando.

### V. Feito para o celular, para todos e para a rua

- Toda tela DEVE funcionar em 360 px de largura, sem rolagem horizontal.
- Toda ação feita por gesto DEVE ter também um botão, e o app DEVE funcionar por teclado e leitor de
  tela, no nível AA das WCAG 2.2.
- Todo texto de tela DEVE existir em inglês, português do Brasil e espanhol.
- Viagem já salva DEVE abrir sem internet. O que depende da rede DEVE avisar quando ela faltar.

**Por quê**: o app é usado em viagem, com uma mão, em rede ruim e por quem não fala a língua local.

### VI. O mais simples que resolve

- As regras de negócio DEVEM ficar separadas das telas e rodar em teste sem navegador.
- A mesma entrada DEVE gerar o mesmo roteiro.
- Servidor, conta de usuário, serviço pago ou nova dependência só entram com motivo e alternativa
  descartada escritos no plano.
- Código para necessidade futura NÃO DEVE ser escrito.

**Por quê**: cada peça a mais é uma peça para manter, pagar e explicar.

### VII. O caso é contado como aconteceu

- Comandos, documentos gerados, erros e telas de cada etapa DEVEM ser registrados em `docs/caso/` na
  mesma etapa em que ocorreram.
- Erro NÃO DEVE ser apagado do registro, nem resultado melhorado.
- O código da primeira versão do Partiu NÃO DEVE ser copiado. Qualquer reaproveitamento, inclusive de
  textos e dados, DEVE ser declarado no diário.

**Por quê**: a construção será um caso real na revista Oficina de IA, e o leitor precisa poder confiar nele.

## Limites do produto

- **Mesmo produto**: a referência é a primeira versão do Partiu. Acrescentar ou retirar função em
  relação a ela DEVE ser uma decisão visível na especificação.
- **Marca própria**: o app pode seguir padrões conhecidos de aplicativos de deslizar, mas NÃO DEVE usar
  marca, textos ou imagens de terceiros sem licença.
- **Conteúdo elétrico**: orientação sobre tomada, voltagem ou instalação elétrica DEVE ser conferida na
  norma ABNT aplicável e só é publicada depois da revisão do Ruiz. Exceção a isso DEVE ser decidida
  pelo Ruiz e registrada na especificação.

## Fluxo de trabalho e revisão

1. As etapas seguem a ordem do Spec Kit: constituição, especificação, esclarecimentos, plano, tarefas,
   análise e implementação.
2. Cada etapa termina com o documento entregue ao Ruiz e o diário atualizado. Sem aprovação, não há etapa
   seguinte.
3. O plano DEVE conferir cada princípio desta constituição. Violação sem justificativa barra o plano.
4. Antes de entrar no ramo principal, a mudança DEVE passar em verificação de código, testes e build.
5. Publicar o app para o público DEVE ter o aval do Ruiz.

## Governance

- Esta constituição prevalece sobre os demais documentos do projeto. Em conflito, muda-se o outro
  documento ou emenda-se esta.
- **Emenda**: é proposta por escrito, com motivo e efeito sobre o que já existe, e só vale com a aprovação
  do Ruiz.
- **Versão**: MAJOR quando um princípio é removido ou muda de sentido; MINOR quando entra princípio ou
  seção; PATCH quando só a redação muda.
- **Conferência**: cada plano e cada revisão de código DEVE verificar o cumprimento dos princípios, e o
  comando `/speckit-analyze` é rodado antes da implementação.

**Version**: 1.0.0 | **Ratified**: TODO(RATIFICATION_DATE): aguarda a aprovação do Ruiz | **Last Amended**: 2026-12-31
